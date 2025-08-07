import { addDoc,  collection, doc, Firestore, getDoc, getDocs, onSnapshot, orderBy, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import type { Chat, IMessage } from "~/types";

export const useChat = () => {
    const {$db} = useNuxtApp();

    const getChats = async (userId: string) => {
        const chatsRef = collection($db, "chats");
        const q = query(chatsRef, where("members", "array-contains", userId));
        const snapshot = await getDocs(q);
      
        const chats = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      
        return chats;

    };

    const getMessagesForChat = async (chatId: string) => {
        const messagesRef = collection($db, "chats", chatId, "messages");
        const q = query(messagesRef, orderBy("creationTime"));
        const snapshot = await getDocs(q);
      
        const messages = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data() as IMessage
        }));
      
        return messages;
    };

    const getChatById = async (chatId: string) => {
      const chatRef = doc($db, "chats", chatId);
      const snapshot = await getDoc(chatRef);

      if (snapshot.exists()) {
        return {
          id: snapshot.id,
          ...snapshot.data()
        };
      } else {
        return null; // Chat not found
      }
    }

    const createChat = async (newChat: Chat, chatId: string) => {
      
      const chatRef = doc($db, "chats", chatId); // use custom ID
      await setDoc(chatRef, {
        ...newChat,
        creationTime: serverTimestamp()
      });
      return chatRef.id;
    }
    const addMessageToChat = async (chatId: string, message: IMessage) => {
      const messagesRef = collection($db, "chats", chatId, "messages");
    
      const docRef = await addDoc(messagesRef, {
        ...message,
        creationTime: serverTimestamp(),
      });
    
      return docRef.id; // ID of the new message
    };

   
  
    
    return {
        getChats,
        getMessagesForChat,
        createChat,
        addMessageToChat,
        getChatById
    }
}