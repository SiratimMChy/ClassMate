import Swal from 'sweetalert2';

const swalBase = Swal.mixin({
  reverseButtons: true,
  focusCancel: true,
  customClass: {
    popup: 'rounded-3xl border border-slate-200 shadow-2xl font-sans',
    title: 'text-xl font-bold text-zinc-900',
    htmlContainer: 'text-sm text-slate-600',
    confirmButton:
      'rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors focus:outline-none',
    cancelButton:
      'rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none',
    actions: 'gap-2.5',
  },
  buttonsStyling: false,
});

const sweetToastMixin = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  customClass: {
    popup: 'rounded-2xl border border-slate-200 shadow-xl font-sans text-sm',
  },
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

/**
 * SweetAlert2 toast — used for delete, remove, reject, update, approve, and edit outcomes.
 */
export function sweetToast(message, icon = 'success') {
  return sweetToastMixin.fire({
    icon,
    title: message,
  });
}

/**
 * SweetAlert2 confirmation modal for destructive delete / remove / clear actions.
 */
export async function confirmDelete({
  title = 'Are you sure?',
  text = 'This action cannot be undone.',
  confirmButtonText = 'Yes, delete',
} = {}) {
  const result = await swalBase.fire({
    icon: 'warning',
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancel',
    customClass: {
      popup: 'rounded-3xl border border-slate-200 shadow-2xl font-sans',
      title: 'text-xl font-bold text-zinc-900',
      htmlContainer: 'text-sm text-slate-600',
      confirmButton:
        'rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition-colors focus:outline-none',
      cancelButton:
        'rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none',
      actions: 'gap-2.5',
    },
  });
  return result.isConfirmed;
}

/**
 * SweetAlert2 confirmation modal for update / approve / edit actions.
 */
export async function confirmUpdate({
  title = 'Confirm update?',
  text = 'Please confirm you want to apply this change.',
  confirmButtonText = 'Yes, update',
} = {}) {
  const result = await swalBase.fire({
    icon: 'question',
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'Cancel',
    customClass: {
      popup: 'rounded-3xl border border-slate-200 shadow-2xl font-sans',
      title: 'text-xl font-bold text-zinc-900',
      htmlContainer: 'text-sm text-slate-600',
      confirmButton:
        'rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors focus:outline-none',
      cancelButton:
        'rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none',
      actions: 'gap-2.5',
    },
  });
  return result.isConfirmed;
}
