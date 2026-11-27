import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError } from './firebase';
import {
  DEFAULT_CATEGORY_NAMES,
  OperationType,
  slugifyCategory,
  type AdminEmailEntry,
  type Category,
  type Product,
  type ProductInput,
} from '../types/store';

function assertAuthenticatedUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Owner sign-in is required to perform this action.');
  }
  return uid;
}

function sanitizeProductPayload(input: ProductInput) {
  const name = input.name.trim().slice(0, 120);
  const category = input.category.trim().slice(0, 60);
  const description = input.description.trim().slice(0, 1000);
  const price = Number(input.price);
  const imageDataUrl = input.imageDataUrl.trim();

  if (!name) {
    throw new Error('Please enter a product name.');
  }
  if (!category) {
    throw new Error('Please choose a clothing category.');
  }
  if (!Number.isFinite(price) || price < 0 || price > 10000000) {
    throw new Error('Please enter a valid price in Indian Rupees (₹0 to ₹1,00,00,000).');
  }
  if (!imageDataUrl || imageDataUrl.length > 750000) {
    throw new Error('Please upload a valid product photograph (under 750 KB after compression).');
  }

  return {
    name,
    price: Math.round(price * 100) / 100,
    category,
    description,
    imageDataUrl,
    inStock: Boolean(input.inStock),
    featured: Boolean(input.featured),
  };
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Product[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          price: Number(data.price ?? 0),
          category: String(data.category ?? ''),
          description: String(data.description ?? ''),
          imageDataUrl: String(data.imageDataUrl ?? ''),
          inStock: Boolean(data.inStock ?? true),
          featured: Boolean(data.featured ?? false),
          updatedBy: String(data.updatedBy ?? ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'products');
    },
  );
}

export function subscribeCategories(
  onData: (categories: Category[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Category[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name ?? ''),
          slug: String(data.slug ?? ''),
          sortOrder: Number(data.sortOrder ?? 0),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'categories');
    },
  );
}

export function subscribeAdminEmails(
  onData: (entries: AdminEmailEntry[]) => void,
  onError?: (error: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, 'adminEmails'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AdminEmailEntry[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          email: String(data.email ?? docSnap.id),
          label: String(data.label ?? ''),
          addedBy: String(data.addedBy ?? ''),
          createdAt: data.createdAt,
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, 'adminEmails');
    },
  );
}

export async function createProduct(input: ProductInput): Promise<string> {
  const uid = assertAuthenticatedUid();
  const payload = sanitizeProductPayload(input);
  try {
    const docRef = await addDoc(collection(db, 'products'), {
      ...payload,
      updatedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'products');
  }
}

export async function updateProduct(productId: string, input: ProductInput): Promise<void> {
  const uid = assertAuthenticatedUid();
  const payload = sanitizeProductPayload(input);
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      ...payload,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductStock(product: Product): Promise<void> {
  const uid = assertAuthenticatedUid();
  const path = `products/${product.id}`;
  try {
    await updateDoc(doc(db, 'products', product.id), {
      inStock: !product.inStock,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  assertAuthenticatedUid();
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCategory(name: string, sortOrder: number): Promise<void> {
  assertAuthenticatedUid();
  const cleanName = name.trim().slice(0, 60);
  if (!cleanName) {
    throw new Error('Please enter a category name.');
  }
  const slug = slugifyCategory(cleanName).slice(0, 60);
  const path = `categories/${slug}`;
  try {
    await setDoc(doc(db, 'categories', slug), {
      name: cleanName,
      slug,
      sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  assertAuthenticatedUid();
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultCategories(): Promise<void> {
  assertAuthenticatedUid();
  try {
    const batch = writeBatch(db);
    DEFAULT_CATEGORY_NAMES.forEach((catName, idx) => {
      const slug = slugifyCategory(catName);
      batch.set(doc(db, 'categories', slug), {
        name: catName,
        slug,
        sortOrder: (idx + 1) * 10,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function addAuthorizedAdminEmail(email: string, label: string): Promise<void> {
  const uid = assertAuthenticatedUid();
  const normalized = email.trim().toLowerCase();
  if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(normalized) || normalized.length > 254) {
    throw new Error('Please enter a valid Google email address.');
  }
  const cleanLabel = label.trim().slice(0, 120) || 'Store Manager';
  const path = `adminEmails/${normalized}`;
  try {
    await setDoc(doc(db, 'adminEmails', normalized), {
      email: normalized,
      label: cleanLabel,
      addedBy: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAuthorizedAdminEmail(emailKey: string): Promise<void> {
  assertAuthenticatedUid();
  const path = `adminEmails/${emailKey}`;
  try {
    await deleteDoc(doc(db, 'adminEmails', emailKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
