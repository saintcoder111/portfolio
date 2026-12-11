document.addEventListener('DOMContentLoaded', () => {
    // ---------- Accessible tabs helpers ----------
    function setSelectedTab(buttons, selected) {
        buttons.forEach(btn => {
            const isSelected = btn === selected;
            btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            btn.setAttribute('tabindex', isSelected ? '0' : '-1');
        });
    }

    // Arrow / Home / End keyboard navigation inside a tablist (activates on focus).
    function enableTabKeyboard(buttons) {
        const list = Array.from(buttons);
        list.forEach((btn, i) => {
            btn.addEventListener('keydown', (e) => {
                let next = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = list[(i + 1) % list.length];
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = list[(i - 1 + list.length) % list.length];
                else if (e.key === 'Home') next = list[0];
                else if (e.key === 'End') next = list[list.length - 1];
                if (!next) return;
                e.preventDefault();
                next.focus();
                next.click();
            });
        });
    }

    const tabButtons = document.querySelectorAll('.hero-tab');
    const lists = document.querySelectorAll('.hero-list');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('hero-tab-active'));
            button.classList.add('hero-tab-active');
            setSelectedTab(tabButtons, button);

            const target = button.dataset.target;

            lists.forEach(list => {
                if (list.dataset.tab === target) {
                    list.classList.add('hero-list-active');
                    list.removeAttribute('aria-hidden');
                } else {
                    list.classList.remove('hero-list-active');
                    list.setAttribute('aria-hidden', 'true');
                }
            });
        });
    });

    enableTabKeyboard(tabButtons);

    // ---------- Career dropdown ----------
    const careerDropdown = document.querySelector('.career-dropdown');
    const careerTrigger = careerDropdown ? careerDropdown.querySelector('.career-trigger') : null;

    if (careerDropdown && careerTrigger) {
        const setCareerOpen = (open) => {
            careerDropdown.classList.toggle('career-open', open);
            careerTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        careerTrigger.addEventListener('click', () => {
            setCareerOpen(careerTrigger.getAttribute('aria-expanded') !== 'true');
        });

        careerDropdown.addEventListener('mouseenter', () => setCareerOpen(true));
        careerDropdown.addEventListener('mouseleave', () => setCareerOpen(false));

        careerDropdown.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && careerTrigger.getAttribute('aria-expanded') === 'true') {
                e.preventDefault();
                setCareerOpen(false);
                careerTrigger.focus();
            }
        });

        careerDropdown.addEventListener('focusout', (e) => {
            if (!careerDropdown.contains(e.relatedTarget)) setCareerOpen(false);
        });

        document.addEventListener('click', (e) => {
            if (!careerDropdown.contains(e.target)) setCareerOpen(false);
        });
    }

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

    const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const pageRegions = document.querySelectorAll('body > header, body > main, body > footer, body > .skip-link');
    let activeModal = null;
    let lastFocused = null;

    function trapFocus(e) {
        if (!activeModal) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closeAllModals();
            return;
        }
        if (e.key !== 'Tab') return;
        const items = Array.from(activeModal.querySelectorAll(FOCUSABLE))
            .filter(el => el.offsetParent !== null);
        if (!items.length) {
            e.preventDefault();
            return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || !activeModal.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !activeModal.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
        }
    }

    document.addEventListener('keydown', trapFocus);

    function openModal(modal) {
        if (!modal) return;
        if (!activeModal) lastFocused = document.activeElement;
        if (activeModal && activeModal !== modal) {
            activeModal.classList.remove('modal-open');
            activeModal.setAttribute('aria-hidden', 'true');
        }
        modal.classList.add('modal-open');
        modal.setAttribute('aria-hidden', 'false');
        pageRegions.forEach(el => el.setAttribute('inert', ''));
        activeModal = modal;

        const firstField = modal.querySelector('input, select, textarea');
        const target = firstField || modal.querySelector('.modal-close');
        if (target) target.focus();
    }

    function closeModal(modal) {
        if (!modal || !modal.classList.contains('modal-open')) return;
        modal.classList.remove('modal-open');
        modal.setAttribute('aria-hidden', 'true');
        if (activeModal === modal) {
            activeModal = null;
            pageRegions.forEach(el => el.removeAttribute('inert'));
            if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
            lastFocused = null;
        }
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

    function closeAllModals() {
        if (originalFormParent && mainForm && !originalFormParent.contains(mainForm)) {
            originalFormParent.appendChild(mainForm);
        }
        closeModal(modalCallback);
        closeModal(modalSuccess);
    }

    document.querySelectorAll('[data-modal-close]').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', closeAllModals);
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
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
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
        setSelectedTab(catalogTabButtons, targetBtn);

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
            setSelectedTab(catalogTabButtons, button);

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


    enableTabKeyboard(catalogTabButtons);

    const initialList = document.querySelector('.catalog-list.catalog-list-active');
    if (initialList) {
        animateCards(initialList);
    }
});
