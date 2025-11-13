// Registration modal and save/export logic
document.addEventListener('DOMContentLoaded', () => {
	const registerBtn = document.getElementById('registerBtn');
	const overlay = document.getElementById('modalOverlay');
	const modalClose = document.getElementById('modalClose');
	const registerForm = document.getElementById('registerForm');
	const exportBtn = document.getElementById('exportBtn');
	const formMessage = document.getElementById('formMessage');

	function openModal() {
		overlay.classList.remove('hidden');
		overlay.setAttribute('aria-hidden', 'false');
		// focus first input
		const first = registerForm.querySelector('input');
		if (first) first.focus();
	}

	function closeModal() {
		overlay.classList.add('hidden');
		overlay.setAttribute('aria-hidden', 'true');
		formMessage.textContent = '';
		registerForm.reset();
	}

	registerBtn && registerBtn.addEventListener('click', openModal);
	modalClose && modalClose.addEventListener('click', closeModal);
	overlay && overlay.addEventListener('click', (e) => {
		if (e.target === overlay) closeModal();
	});

	registerForm && registerForm.addEventListener('submit', (e) => {
		e.preventDefault();
		const fd = new FormData(registerForm);
		const user = {
			name: fd.get('name')?.trim() || '',
			email: fd.get('email')?.trim() || '',
			password: fd.get('password') || '',
			createdAt: new Date().toISOString()
		};

		if (!user.name || !user.email || user.password.length < 6) {
			formMessage.style.color = '#c33';
			formMessage.textContent = 'Пожалуйста, заполните форму корректно. Пароль минимум 6 символов.';
			return;
		}

		// Save to localStorage (append to users array)
		try {
			const raw = localStorage.getItem('users');
			const users = raw ? JSON.parse(raw) : [];
			users.push(user);
			localStorage.setItem('users', JSON.stringify(users));
			formMessage.style.color = '#0a7';
			formMessage.textContent = 'Пользователь сохранён в локальное хранилище.';
			// clear password field for security
			registerForm.password.value = '';
		} catch (err) {
			formMessage.style.color = '#c33';
			formMessage.textContent = 'Ошибка при сохранении: ' + (err.message || err);
		}
	});

	// Export: download current form data (if filled) else all users
	exportBtn && exportBtn.addEventListener('click', () => {
		const fd = new FormData(registerForm);
		const hasFormData = fd.get('name') || fd.get('email') || fd.get('password');
		let payload;
		if (hasFormData && fd.get('email')) {
			payload = {
				name: fd.get('name')?.trim() || '',
				email: fd.get('email')?.trim() || '',
				password: fd.get('password') || '',
				exportedAt: new Date().toISOString()
			};
		} else {
			const raw = localStorage.getItem('users');
			payload = raw ? JSON.parse(raw) : [];
		}

		const dataStr = JSON.stringify(payload, null, 2);
		const blob = new Blob([dataStr], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `registration-${Date.now()}.json`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
	});

	// helpful console hint
	console.log('Registration module loaded.');
});
