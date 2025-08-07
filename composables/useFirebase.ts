import type { Firestore } from "firebase/firestore";
import { collection, addDoc, query, where, getDocs, doc, getDoc, updateDoc, deleteDoc, setDoc } from "firebase/firestore";
import type { User } from "~/interfaces/user";

export const useFirebase = () => {
  const config = useRuntimeConfig();

  const getFirebaseConfig = () => {
    return {
      apiKey: config.public.firebaseApiKey,
      authDomain: config.public.firebaseAuthDomain,
      projectId: config.public.firebaseProjectId,
      storageBucket: config.public.firebaseStorageBucket,
      messagingSenderId: config.public.firebaseMessagingSenderId,
      appId: config.public.firebaseAppId,
      measurementId: config.public.firebaseMeasurementId,
    };
  };

  const createUser = (db: Firestore, data: User) => {
    const reference = collection(db, "users");

    return addDoc(reference, data);
  };

  const findUserByEmail = async (db: Firestore, email: string) => {
    const userQuery = query(
      collection(db, "users"),
      where("email", "==", email)
    );
  
    const snapshot = await getDocs(userQuery);
  
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return {
        id: doc.id,         // optional: include Firestore doc ID
        ...doc.data() as User,      // return user fields
      };
    }
  
    return null; // No user found
  };

  const findUserById = async (db: Firestore, id: string) => {
    const userRef = doc(db, "users", id);
    const userSnap = await getDoc(userRef);
  
    if (userSnap.exists()) {
      return {
        id: userSnap.id,
        ...userSnap.data() as User,
      };
    }
  
    return null;
  };


  // Get a single user by ID
  const getUserById = (db: Firestore, userId: string) => {
    const userRef = doc(db, "users", userId);
    return getDoc(userRef);
  };

  // Update a user by ID
  const updateUserById = (db: Firestore, userId: string, updatedData: Partial<User>) => {
    const userRef = doc(db, 'users', userId);
    return updateDoc(userRef, updatedData);
  };

  // Delete a user by ID
  const deleteUserById = (db: Firestore, userId: string) => {
    const userRef = doc(db, 'users', userId);
    return deleteDoc(userRef);
  };

  // Set a document with a custom ID (overwrites if exists)
  const setUserWithCustomId = (db: Firestore, userId: string, data: User) => {
    const userRef = doc(db, 'users', userId);
    return setDoc(userRef, data); // Overwrites existing or creates new
  };
  return {
    getFirebaseConfig,
    createUser,
    findUserByEmail,
    getUserById,
    updateUserById,
    deleteUserById,
    setUserWithCustomId,
    findUserById
  };
};
