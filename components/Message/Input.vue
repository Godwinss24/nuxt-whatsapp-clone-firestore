<script lang="ts" setup>
import { myMessageStore } from '~/stores/chats'
import type { IMessage } from '~/types'

const msgText = ref('')

// const { sendTextMessage } = useMutationInConvex()
// const { tokenIdentifier } = useGetTokenIdentifier()


const chatsStore = useChatsStore()

const {$toast, $db} = useNuxtApp();

const {findUserByEmail} = useFirebase();

const {addMessageToChat} = useChat();

const me = reactive<{id: string | null, fullName: string | null, displayImage: string | null, email: string}>({id:null, fullName:null, displayImage: null, email: '' });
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
		me.displayImage = user.profilePicture;
		me.email = user.email;
};

const {updateMessage, $state, } = myMessageStore();

const messages = $state.messages


const handleSendMessage = async () => {
	try {
		const newMessage:IMessage = {
              content: msgText.value,
              creationTime: Date.now(),
              messageType: 'text',
              sender: {
                creationTime: Date.now(),
				email: me.email,
				id: me.id as any,
				image: me.displayImage || '/placeholder.png',
				isOnline: false,
				tokenIdentifier: '',
				name: me.fullName as any
              }
            }

			await addMessageToChat($state.chat.chatId, newMessage);
			updateMessage(newMessage);
			console.log(messages);
		msgText.value = ''
	} catch (error) {
		// @ts-ignore
		$toast.error(error?.message)
		console.error(error)
	}
}

const onSelectEmoji = (emoji: any) => (msgText.value += emoji);

onMounted(() => loadUser())
</script>
<template>
	<div class="bg-gray-primary p-2 flex gap-4 items-center">
		<div class="relative flex gap-2 ml-2">
			<!-- EMOJI PICKER WILL GO HERE -->
			<EmojiPicker @select-emoji="onSelectEmoji" />
			<MediaDropdown />
		</div>

		<form class="w-full flex gap-3" @submit.prevent="handleSendMessage">
			<div class="flex-1">
				<Input
					type="text"
					placeholder="Type a message"
					class="py-2 text-sm w-full rounded-lg shadow-sm !bg-gray-tertiary focus-visible:ring-transparent"
					v-model="msgText"
				/>
			</div>
			<div class="mr-4 flex items-center gap-3">
				<Button
					v-if="msgText.length > 0"
					type="submit"
					size="sm"
					class="bg-transparent text-foreground hover:bg-transparent"
				>
					<IconSend />
				</Button>

				<Button
					v-else
					type="submit"
					size="sm"
					class="bg-transparent text-foreground hover:bg-transparent"
				>
					<IconMic />
				</Button>
			</div>
		</form>
	</div>
</template>
