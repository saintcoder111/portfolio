document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.hero-tab');
    const lists = document.querySelectorAll('.hero-list');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('hero-tab-active'));
            button.classList.add('hero-tab-active');

            const target = button.dataset.target;

            lists.forEach(list => {
                if (list.dataset.tab === target) {
                    list.classList.add('hero-list-active');
                } else {
                    list.classList.remove('hero-list-active');
                }
            });
        });
    });

    const scrollToCatalogBtn = document.querySelector('.hero-actions .btn.btn-outline');
    const catalogSection = document.getElementById('catalog');

    if (scrollToCatalogBtn && catalogSection) {
        scrollToCatalogBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetY = catalogSection.getBoundingClientRect().top + window.scrollY - 40;
            window.scrollTo({ top: targetY, behavior: 'smooth' });
        });
    }

     const catalogNavLink = document.querySelector('.main-nav a[href="#catalog"]');

    if (catalogNavLink && catalogSection) {
        catalogNavLink.addEventListener('click', (e) => {
            e.preventDefault();
            catalogSection.scrollIntoView({ behavior: 'smooth' });
        });
    }

    const callbackOpen = document.getElementById('callback-open');
    const exchangeOpen = document.getElementById('exchange-open');
    const modalCallback = document.getElementById('callback-modal');
    const modalSuccess = document.getElementById('callback-success');
    const modalFormSlot = document.getElementById('modal-form-slot');

    const mainForm = document.getElementById('main-contact-form');
    const originalFormParent = mainForm ? mainForm.parentElement : null;

    function openModal(modal) {
        if (!modal) return;
        modal.classList.add('modal-open');
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('modal-open');
    }

    if (callbackOpen && modalCallback && mainForm && modalFormSlot) {
        callbackOpen.addEventListener('click', (e) => {
            e.preventDefault();
            modalFormSlot.appendChild(mainForm);
            openModal(modalCallback);
        });
    }

    if (exchangeOpen && modalCallback && mainForm && modalFormSlot) {
        exchangeOpen.addEventListener('click', (e) => {
            e.preventDefault();
            modalFormSlot.appendChild(mainForm);
            openModal(modalCallback);
        });
    }

    document.querySelectorAll('[data-modal-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            if (originalFormParent && mainForm && !originalFormParent.contains(mainForm)) {
                originalFormParent.appendChild(mainForm);
            }
            closeModal(modalCallback);
            closeModal(modalSuccess);
        });
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', () => {
            if (originalFormParent && mainForm && !originalFormParent.contains(mainForm)) {
                originalFormParent.appendChild(mainForm);
            }
            closeModal(modalCallback);
            closeModal(modalSuccess);
        });
    });

    const phoneInput = mainForm ? mainForm.querySelector('input[name="phone"]') : null;
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');

            if (value.startsWith('8')) value = '7' + value.slice(1);
            if (!value.startsWith('7')) value = '7' + value;

            value = value.slice(0, 11);

            let result = '+7';
            const d = value.slice(1);

            if (d.length > 0) result += ' ' + d.slice(0, 3);
            if (d.length >= 4) result += ' ' + d.slice(3, 6);
            if (d.length >= 7) result += '-' + d.slice(6, 8);
            if (d.length >= 9) result += '-' + d.slice(8, 10);

            e.target.value = result;
        });
    }

    if (mainForm) {
        const requiredInputs = mainForm.querySelectorAll('input[required], textarea[required], select[required]');

        requiredInputs.forEach(input => {
            input.addEventListener('invalid', (e) => {
                e.preventDefault();

                if (!input.value.trim()) {
                    if (input.type === 'text') {
                        input.setCustomValidity('Пожалуйста, заполните это поле.');
                    } else if (input.type === 'tel') {
                        input.setCustomValidity('Пожалуйста, укажите номер телефона.');
                    } else {
                        input.setCustomValidity('Пожалуйста, заполните это поле.');
                    }
                } else {
                    input.setCustomValidity('');
                }

                input.reportValidity();
            });

            input.addEventListener('input', () => {
                input.setCustomValidity('');
            });
        });
    }

    if (mainForm) {
        mainForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const phoneInputSubmit = mainForm.querySelector('input[name="phone"]');
            const rawPhone = phoneInputSubmit.value.trim();
            const digits = rawPhone.replace(/\D/g, '');

            if (digits.length < 11) {
                phoneInputSubmit.classList.add('input-error');
                alert('Пожалуйста, введите корректный номер телефона.');
                return;
            }

            phoneInputSubmit.classList.remove('input-error');
            mainForm.reset();

            if (originalFormParent && !originalFormParent.contains(mainForm)) {
                originalFormParent.appendChild(mainForm);
            }
            closeModal(modalCallback);
            openModal(modalSuccess);

            setTimeout(() => {
                closeModal(modalSuccess);
            }, 3500);
        });
    }

    const digestForm = document.querySelector('.digest-form');

    if (digestForm) {
        const emailInput = digestForm.querySelector('input[type="email"][required]');

        if (emailInput) {
            emailInput.addEventListener('invalid', (e) => {
                e.preventDefault();

                if (!emailInput.value.trim()) {
                    emailInput.setCustomValidity('Пожалуйста, введите e‑mail.');
                } else {
                    emailInput.setCustomValidity('Пожалуйста, укажите корректный e‑mail.');
                }

                emailInput.reportValidity();
            });

            emailInput.addEventListener('input', () => {
                emailInput.setCustomValidity('');
            });
        }

        digestForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (!digestForm.checkValidity()) {
                return;
            }

            digestForm.reset();

            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.textContent = 'Вы подписаны на дайджест новостей AVIATOR';
            document.body.appendChild(toast);

            requestAnimationFrame(() => {
                toast.classList.add('toast-show');
            });

            setTimeout(() => {
                toast.classList.remove('toast-show');
                setTimeout(() => toast.remove(), 200);
            }, 3000);
        });
    }
    const catalogTabButtons = document.querySelectorAll('#catalog-tabs .tab');
    const catalogLists = document.querySelectorAll('.catalog-list');
    const catalogDescs = document.querySelectorAll('.catalog-desc');

    function animateCards(list) {
        const cards = list.querySelectorAll('.card');
        cards.forEach(card => {
            card.classList.remove('card-fade-in');
        });

        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('card-fade-in');
            }, 60 * index);
        });
    }

            const aboutLinks = [
        { selector: 'a[href="#catalog"]', target: 'secondary' },
        { selector: 'a[href="#newbuild"]', target: 'newbuild' },
        { selector: 'a[href="#rent"]', target: 'rent' },
        { selector: 'a[href="#country"]', target: 'country' },
        { selector: 'a[href="#commercial"]', target: 'commercial' }
    ];

    function switchCatalogTab(target) {
        const targetBtn = document.querySelector(`#catalog-tabs .tab[data-target="${target}"]`);
        if (!targetBtn) return;

        catalogTabButtons.forEach(btn => btn.classList.remove('tab-active'));
        targetBtn.classList.add('tab-active');

        catalogLists.forEach(list => {
            if (list.dataset.tab === target) {
                list.classList.add('catalog-list-active');
                animateCards(list);
            } else {
                list.classList.remove('catalog-list-active');
            }
        });

        catalogDescs.forEach(desc => {
            if (desc.dataset.tab === target) {
                desc.style.opacity = '0';
                desc.style.transform = 'translateY(4px)';
                desc.classList.add('catalog-desc-active');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        desc.style.opacity = '1';
                        desc.style.transform = 'translateY(0)';
                    });
                });
            } else {
                desc.classList.remove('catalog-desc-active');
                desc.style.opacity = '0';
                desc.style.transform = 'translateY(4px)';
            }
        });
    }
    function smoothScrollTo(targetY, duration = 1200) {
        const startY = window.scrollY;
        const distance = targetY - startY;
        let startTime = null;

        function easeInOutCubic(t) {
            return t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function step(currentTime) {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = easeInOutCubic(progress);

            window.scrollTo(0, startY + distance * ease);

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    aboutLinks.forEach(({ selector, target }) => {
        document.querySelectorAll(selector).forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();

                switchCatalogTab(target);

                setTimeout(() => {
                    const targetY = catalogSection.getBoundingClientRect().top + window.scrollY - 40;
                    smoothScrollTo(targetY, 1200);
                }, 50);
            });
        });
    });


    catalogTabButtons.forEach(button => {
        button.addEventListener('click', () => {
            catalogTabButtons.forEach(btn => btn.classList.remove('tab-active'));
            button.classList.add('tab-active');

            const target = button.dataset.target;


            catalogLists.forEach(list => {
                if (list.dataset.tab === target) {
                    list.classList.add('catalog-list-active');
                    animateCards(list);
                } else {
                    list.classList.remove('catalog-list-active');
                }
            });


            catalogDescs.forEach(desc => {
                if (desc.dataset.tab === target) {
                desc.style.opacity = '0';
                desc.style.transform = 'translateY(4px)';
                desc.classList.add('catalog-desc-active');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        desc.style.opacity = '1';
                        desc.style.transform = 'translateY(0)';
                    });
                });
            } else {
                desc.classList.remove('catalog-desc-active');
                desc.style.opacity = '0';
                desc.style.transform = 'translateY(4px)';
            }
        });
        });
    });

        const aboutLink = document.querySelector('a[href="#about"]');
    const aboutSection = document.getElementById('about');

    if (aboutLink && aboutSection) {
        aboutLink.addEventListener('click', (e) => {
            e.preventDefault();
            const targetY = aboutSection.getBoundingClientRect().top + window.scrollY - 40;
            smoothScrollTo(targetY, 1200);
        });
    }


    const initialList = document.querySelector('.catalog-list.catalog-list-active');
    if (initialList) {
        animateCards(initialList);
    }
});
