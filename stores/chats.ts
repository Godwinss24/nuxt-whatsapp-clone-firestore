import { defineStore } from "pinia";
import type { Conversation, IMessage } from "@/types";
import type { Chat,  } from '~/types';


export const useChatsStore = defineStore("chats", () => {
  const selectedConversation = ref<Conversation | null>(null);

  const setSelectedConversation = (conversation: Conversation | null) => {
    selectedConversation.value = conversation;
  };

  return { selectedConversation, setSelectedConversation };
});

export const myMessageStore = defineStore("myMessages", {
  state: () => ({
    messages: [
    ] as IMessage[], chat: {} as Chat
  }),
  actions: {
	updateMessage (message: any) {
		this.$state.messages.push({
			...message
		});
	},

  getMessages(){
    return this.$state.messages
  },

  clearMessages (){
    this.$state.messages = [];
  },

  updateChat(newChat:Chat){
    this.$state.chat = newChat;
  }
  
  }
});
