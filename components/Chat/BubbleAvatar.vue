<script lang="ts" setup>
import type { IMessage } from '@/types'

const senderImage = computed(() => props.message.sender?.image || '/placeholder.png')
const props = defineProps<{
	message: IMessage
	isMember: boolean
}>()
</script>

<template>
	<Avatar class="overflow-visible relative">
		<div
			v-if="isMember"
			class="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full border-2 border-foreground"
		/>

		<AvatarImage :src="senderImage" class="rounded-full object-cover w-8 h-8" />
		<AvatarFallback class="w-8 h-8">
			<div class="animate-pulse bg-gray-tertiary rounded-full"></div>
		</AvatarFallback>
	</Avatar>
</template>
