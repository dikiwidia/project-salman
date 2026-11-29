<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fetchProduct, updateProduct } from "../api/products";

const router = useRouter();
const route = useRoute();

const productId = route.params.id; // productId = 12
const isFetching = ref(false);

const form = reactive({
  code: "",
  name: "",
  price: "",
  expired_date: "",
  supplier_name: "",
});

const errors = ref({});
const errorMessage = ref("");
const isLoading = ref(false);

const fields = [
  {
    key: "code",
    label: "Kode Produk",
    type: "text",
    placeholder: "PRD-001",
    required: true,
  },
  {
    key: "name",
    label: "Nama Produk",
    type: "text",
    placeholder: "Nama produk",
    required: true,
  },
  {
    key: "price",
    label: "Harga (Rp)",
    type: "number",
    placeholder: "0",
    required: true,
  },
  {
    key: "expired_date",
    label: "Tanggal Kedaluwarsa",
    type: "date",
    required: false,
  },
  {
    key: "supplier_name",
    label: "Nama Supplier",
    type: "text",
    placeholder: "Nama supplier",
    required: true,
  },
];

const submit = async () => {
  isLoading.value = true;
  errors.value = {};
  errorMessage.value = "";
  try {
    const payload = {
      ...form,
      expired_date: form.expired_date || null,
    };

    await updateProduct(productId, payload);

    router.push({ name: "products.index" });
  } catch (error) {
    errors.value = error.errors ?? {};
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
};

async function loadProduct() {
  isFetching.value = true;
  errorMessage.value = "";

  try {
    const product = await fetchProduct(productId);

    Object.keys(form).forEach((key) => {
      form[key] = product[key] ?? "";
    });
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isFetching.value = false;
  }
}

onMounted(() => loadProduct());
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold">Ubah Produk</h1>
        <p class="text-sm text-gray-500">Perbarui data produk di bawah ini.</p>
      </div>
      <RouterLink
        :to="{ name: 'products.index' }"
        class="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-100"
      >
        Kembali
      </RouterLink>
    </div>

    <div
      v-if="errorMessage"
      class="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {{ errorMessage }}
    </div>

    <div
      v-if="isFetching"
      class="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 shadow-sm"
    >
      Memuat data produk...
    </div>

    <form
      v-else
      class="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
      @submit.prevent="submit"
    >
      <div v-for="field in fields" :key="field.key">
        <label
          :for="field.key"
          class="mb-1 block text-sm font-medium text-gray-700"
        >
          {{ field.label }}
          <span v-if="field.required" class="text-red-500">*</span>
        </label>
        <input
          :id="field.key"
          v-model="form[field.key]"
          :type="field.type"
          :placeholder="field.placeholder"
          :required="field.required"
          :min="field.type === 'number' ? 0 : undefined"
          :step="field.type === 'number' ? '0.01' : undefined"
          :class="[
            'block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2',
            errors[field.key]
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
              : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200',
          ]"
        />
        <p v-if="errors[field.key]" class="mt-1 text-xs text-red-600">
          {{ errors[field.key][0] }}
        </p>
      </div>

      <div class="flex justify-end gap-2 border-t border-gray-100 pt-5">
        <RouterLink
          :to="{ name: 'products.index' }"
          class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
        >
          Batal
        </RouterLink>
        <button
          type="submit"
          class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          :disabled="isLoading"
        >
          {{ isLoading ? "Menyimpan..." : "Simpan" }}
        </button>
      </div>
    </form>
  </div>
</template>
