<script lang="ts" setup>
import { ref, watch, onMounted } from 'vue'
import { useChatsStore } from '~/server/utils/fakeChatStore'
import { myMessageStore } from '~/stores/chats'

const chatsStore = useChatsStore()

const {$toast, $db} = useNuxtApp();

const {findUserByEmail} = useFirebase();

const me = reactive<{id: string | null, fullName: string | null}>({id:null, fullName:null });
const loadUser = async () => {
	const emailCookie = useCookie('email');
		if(!emailCookie.value){
			$toast.error('Session expired, login again.')
			await navigateTo('/sign-in')
			return;
		}

		// Get user because we need user's ID.
		const user = await findUserByEmail($db, emailCookie.value);
		if(!user){
			$toast.error('User does not exist');
			await navigateTo('/sign-in');
			return;
		};
		me.id = user.id;
		me.fullName = user.fullName;
};

const lastMessageRef = ref<HTMLElement[]>([]);

const store = myMessageStore();

const messages = store.$state.messages;

// Scroll to last message
const scrollToLastMessage = () => {
	setTimeout(() => {
		if (lastMessageRef.value?.length) {
			lastMessageRef.value.at(-1)?.scrollIntoView({ behavior: 'smooth' })
		}
	}, 100)
}
const previousMessage = computed(() => messages.length > 0 ? messages[messages.length - 1] : undefined)

watch([messages, () => chatsStore.selectedConversation], scrollToLastMessage)
onMounted(scrollToLastMessage)
onMounted(() => {
	loadUser()
	
})
</script>

<template>
	<div class="relative p-3 flex-1 overflow-auto h-full bg-chat-tile-light dark:bg-chat-tile-dark">
		<div class="mx-12 flex flex-col gap-3 h-full" v-if="messages.length > 0">
			<div
				v-for="(message, index) in messages"
				:key="message.creationTime"
				ref="lastMessageRef"
			>
				<ChatBubble
					:message="message"
					:previousMessage="previousMessage"
					:me="me"
				/>
			</div>
		</div>
		<div v-else class="text-center text-gray-500 mt-10">No messages yet.</div>
	</div>
</template>
