<script lang="ts" setup>
definePageMeta({ layout: 'auth', })
import type { User } from '~/interfaces/user';
import * as z from 'zod';
import { useForm, Field } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { getAuth, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword  } from 'firebase/auth';


const { $app, $toast, $db } = useNuxtApp();

const {start,finish} = useLoadingIndicator();

const schema = z.object({
    email: z.string({ message: 'Email cannot be empty' }).email('Provide a valid email'),
    fullName: z.string({ message: 'Name cannot be empty' }).min(3, 'Name cannot be empty'),
    password: z.string({ message: 'Password cannot be empty' }).min(8, 'Must be at least 8 characters').regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])/,
        'Password must contain uppercase, lowercase, number, and special character'),
    // acceptConditions: z.literal(true, 'You must agree to the terms and conditions'),
});

type Schema = z.output<typeof schema>;

const initialValues: Schema = {
    email: '',
    fullName: '',
    password: '',
    // acceptConditions: false as unknown as true,
};

const { handleSubmit, isSubmitting } = useForm({
    validationSchema: toTypedSchema(schema),
    initialValues,
});

const isLoading = ref(false);

const {createUser} = useFirebase();


const passwordFieldType = ref('text');

const togglePasswordType = () => {
    if (passwordFieldType.value === 'text') {
        passwordFieldType.value = 'password';
    } else {
        passwordFieldType.value = 'text';
    }
};


const initiateLoginWithGoogle = async () => {
  isLoading.value = true;
  start();

  try {
    const { $app } = useNuxtApp();
    const auth = getAuth($app);
    const provider = new GoogleAuthProvider();

    const userCredentials = await signInWithPopup(auth, provider);
    const user = userCredentials.user;

    if (!user.email) {
      $toast.error('Email not found');
      return;
    }

    // Create user profile in Firestore via composable
    await createUser($db,{
      email: user.email,
      fullName: user.displayName || '',
      password: null,
      profilePicture: user.photoURL || null,
    });

    const idToken = await user.getIdToken();
    const tokenCookie = useCookie('token');
    const emailCookie = useCookie('email');
    emailCookie.value = user.email;
    tokenCookie.value = idToken;

    await navigateTo('/');
    $toast.success(`Welcome ${user.displayName?.split(' ')[0]}`);
  } catch (error: any) {
    switch (error.code) {
      case "auth/email-already-in-use":
        $toast.error("That email is already registered.");
        break;
      case "auth/invalid-email":
        $toast.error("Invalid email address.");
        break;
      case "auth/weak-password":
        $toast.error("Password is too weak.");
        break;
      default:
        $toast.error(error.message || "An unknown error occurred.");
    }
  } finally {
    isLoading.value = false;
    finish();
  }
};


const onSubmit = handleSubmit(async (data: Schema) => {
  const { email,fullName, password } = data;
  start();

  try {
    const auth = getAuth($app);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Call your composable to store user profile
    await createUser($db,{
      email: email,
      fullName: fullName, // might be empty for manual signup
      password : 'DEF-2292',
      profilePicture: user.photoURL || null,
    });

    $toast.success('Account created');
    await navigateTo('/sign-in');
  } catch (error: any) {
    switch (error.code) {
      case "auth/email-already-in-use":
        $toast.error("That email is already registered.");
        break;
      case "auth/invalid-email":
        $toast.error("Invalid email address.");
        break;
      case "auth/weak-password":
        $toast.error("Password is too weak.");
        break;
      default:
        $toast.error(error.message || "An unknown error occurred.");
    }
  } finally {
    finish();
  }
});

</script>

<template>
    <div>
        <section class="bg-gray-50 dark:bg-gray-900">

            <div
                class="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                <div class="p-6 space-y-4 md:space-y-6 sm:p-8">
                    <h1
                        class="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                        Create an account
                    </h1>
                    <form @submit.prevent="onSubmit" class="space-y-4 md:space-y-6" action="#">
                        <div>
                            <Field v-slot="{ field, errorMessage }" name="email">
                                <label for="email"
                                    class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your
                                    email</label>
                                <input v-bind="field" type="email" name="email" id="email"
                                    class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="name@company.com">
                                    <span v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</span>
                            </Field>
                        </div>
                        <div>
                            <Field v-slot="{ field, errorMessage }" name="fullName">
                            <label for="fullName"
                                class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Full Name</label>
                            <input v-bind="field" type="fullName" name="email" id="email"
                                class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                placeholder="John Doe">
                                <span v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</span>
                            </Field>
                        </div>
                        <div>
                            <Field v-slot="{ field, errorMessage }" name="password">
                            <label for="password"
                                class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                            <input  v-bind="field" type="password" name="password" id="password" placeholder="••••••••"
                                class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                                <span v-if="errorMessage" class="text-red-500 text-sm">{{ errorMessage }}</span>
                            </Field>
                            </div>
                        <div class="flex items-start">
                            <div class="flex items-center h-5">
                                <input  id="terms" aria-describedby="terms" type="checkbox"
                                    class="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-primary-600 dark:ring-offset-gray-800"
                                    >
                            </div>
                            <div class="ml-3 text-sm">
                                <label for="terms" class="font-light text-gray-500 dark:text-gray-300">I accept the <a
                                        class="font-medium text-primary-600 hover:underline dark:text-primary-500"
                                        href="#">Terms and Conditions</a></label>
                                        
                            </div>                            
                        </div>
                        <button type="submit"
                            class="w-full text-white bg-primary hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">Create
                            an account</button>
                        <button type="button" @click="initiateLoginWithGoogle"
                            class="w-full border-2  focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                            Continue with Google
                        </button>
                        <p class="text-sm font-light text-gray-500 dark:text-gray-400">
                            Already have an account? <NuxtLink to="/sign-in" href="#"
                                class="font-medium text-primary-600 hover:underline dark:text-primary-500">Login here
                            </NuxtLink>
                        </p>
                    </form>
                </div>
            </div>

        </section>
    </div>
</template>
