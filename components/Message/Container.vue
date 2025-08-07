<script lang="ts" setup>
import { collection, onSnapshot } from 'firebase/firestore';
import { ref, watch, onMounted } from 'vue'
import { useChatsStore } from '~/server/utils/fakeChatStore'
import { myMessageStore } from '~/stores/chats'
import type { IMessage } from '~/types';

const chatsStore = useChatsStore()

const { $toast, $db } = useNuxtApp();

const { findUserByEmail } = useFirebase();

const me = reactive<{ id: string | null, fullName: string | null }>({ id: null, fullName: null });
const loadUser = async () => {
	const emailCookie = useCookie('email');
	if (!emailCookie.value) {
		$toast.error('Session expired, login again.')
		await navigateTo('/sign-in')
		return;
	}

	// Get user because we need user's ID.
	const user = await findUserByEmail($db, emailCookie.value);
	if (!user) {
		$toast.error('User does not exist');
		await navigateTo('/sign-in');
		return;
	};
	me.id = user.id;
	me.fullName = user.fullName;
};

const lastMessageRef = ref<HTMLElement[]>([]);

const store = myMessageStore();

const messages = computed (() => {
	let proxyMessages = store.$state.messages as any[];
	
	let rawMessages = [];
		for (const index in proxyMessages) {
			const messages = proxyMessages[index]
			for (const index in messages){
				const proxyInnerMessage = messages[index];
				rawMessages.push(toRaw(proxyInnerMessage))
				console.log(rawMessages)
			}
		}

	return rawMessages 
})

const loadMessages = () => {
	// if (messages.value.length > 0) {
	// 	for (const index in store.$state.messages) {
	// 		const message = messages.value[index]
	// 		for (const index in message) {
	// 			const innerMessage = message[index]
	// 			messages.value.push(innerMessage)
	// 			console.log(messages.value)
	// 		}
	// 	}
	// }
}

const listenToNewMessages = async () => {
  const messagesRef = collection($db, "chats", store.$state.chat.chatId, "messages");

  onSnapshot(messagesRef, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === "added") {
        const newMessage = {
          id: change.doc.id,
          ...change.doc.data()
        };

        // Prevent duplicates
        const exists = store.$state.messages.some((msg:any) => msg.id === newMessage.id);
        if (!exists) {
          store.$state.messages.push(newMessage as unknown as IMessage);
        }
      }
    });
  });
};
// Scroll to last message
const scrollToLastMessage = () => {
	setTimeout(() => {
		if (lastMessageRef.value?.length) {
			lastMessageRef.value.at(-1)?.scrollIntoView({ behavior: 'smooth' })
		}
	}, 100)
}
const previousMessage = computed(() => messages.value.length > 0 ? messages.value[messages.value.length - 1] : undefined)

watch([messages, () => chatsStore.selectedConversation], scrollToLastMessage)
onMounted(scrollToLastMessage)
onMounted(() => {
	loadUser(),
	listenToNewMessages()
});
</script>

<template>
	<div class="relative p-3 flex-1 overflow-auto h-full bg-chat-tile-light dark:bg-chat-tile-dark">
		<div class="mx-12 flex flex-col gap-3 h-full" v-if="messages.length > 0">
			<div v-for="(message, index) in messages" :key="index" ref="lastMessageRef">
				<ChatBubble :message="message" :previousMessage="previousMessage" :me="me" />
			</div>
		</div>
		<div v-else class="text-center text-gray-500 mt-10">No messages yet.</div>
	</div>
</template>
