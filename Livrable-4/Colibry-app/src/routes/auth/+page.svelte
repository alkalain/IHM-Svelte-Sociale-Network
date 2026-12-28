<script lang="ts">
    import { enhance } from '$app/forms';
    import type { ActionData, SubmitFunction } from './$types';
    import StudentRegistration from './StudentRegistration.svelte';
    import CompanyRegistration from './CompanyRegistration.svelte';
    import {
        card, title, subtitle, choiceGrid, formClass, label, input, buttonPrimary, buttonSecondary, backButton
    } from './styles';

    type Step = 'choice' | 'role' | 'form';
    type Intent = 'signin' | 'register';
    type Role = 'student' | 'company';

    let { form }: { form: ActionData } = $props();

    let step = $state<Step>('choice');
    let intent = $state<Intent>('signin');
    let role = $state<Role>('student');
    // Messages d'erreur, indexés par l'id du champ
    let showPassword = $state(false);
    let errors = $state<Record<string, string>>({});

    type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

    function errorMessage(field: Field) {
        const { validity } = field;
        if (validity.valueMissing) {
            return field instanceof HTMLSelectElement
                ? 'Veuillez choisir une option.'
                : 'Ce champ est obligatoire.';
        }
        if (validity.typeMismatch) return 'Saisissez une adresse e-mail valide.';
        if (validity.tooShort) return 'Saisissez au moins 8 caractères.';
        return field.validationMessage;
    }

    // Affiche les erreurs des champs et place le curseur sur le premier champ invalide
    function validate(container: Element) {
        const fields = [...container.querySelectorAll<Field>('input, select, textarea')];
        const invalid = fields.filter((field) => field.willValidate && !field.validity.valid);

        errors = Object.fromEntries(invalid.map((field) => [field.id, errorMessage(field)]));
        invalid[0]?.focus();
        return invalid.length === 0;
    }

    // Efface l'erreur dès que le champ est corrigé
    function clearError(event: Event) {
        const field = event.target as Field;
        if (errors[field.id] && field.validity.valid) delete errors[field.id];
    }

    const handleSubmit: SubmitFunction = ({ formElement, cancel }) => {
        if (!validate(formElement)) cancel();
    };

    function goTo(next: Step) {
        showPassword = false;
        errors = {};
        step = next;
    }

    function startStudentRegistration() {
        role = 'student';
        goTo('form');
    }

    function startCompanyRegistration() {
        role = 'company';
        goTo('form');
    }
    function errorProps(id: string) {
        return {
            'aria-invalid': errors[id] ? true : undefined,
            'aria-describedby': errors[id] ? `${id}-error` : undefined
        };
    }
</script>

<svelte:head>
    <title>Connexion | Colibry</title>
    <meta name="description" content="Connectez-vous ou créez votre compte Colibry." />
</svelte:head>

{#snippet fieldLabel(id: string, text: string, required = true)}
    <label class={label} for={id}>
        {text}
        {#if required}<span class="text-error" aria-hidden="true">*</span>{/if}
    </label>
    {#if errors[id]}
        <p id="{id}-error" class="m-0 text-sm text-error">{errors[id]}</p>
    {/if}
{/snippet}

{#snippet requiredNote()}
    <p class="m-0 text-sm text-text-muted">
        <span class="text-error" aria-hidden="true">*</span> Champ obligatoire
    </p>
{/snippet}

<main class="mx-auto grid w-[min(1120px,calc(100%-2rem))] grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-start gap-[clamp(2rem,6vw,5rem)] py-[clamp(2rem,7vw,5rem)] max-[761px]:grid-cols-1">
    <header class="sticky top-8 max-w-md py-4 max-[761px]:static max-[761px]:pb-0">
        <a class="font-logo text-[2rem] text-primary no-underline" href="/" aria-label="Colibry, accueil">Colibry</a>
        <p class="mt-8 mb-2 text-[0.8rem] font-bold tracking-[0.1em] text-accent uppercase max-[761px]:mt-4">Le réseau qui fait éclore les idées</p>
        <h1 class="m-0 font-sans text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.1] font-normal">Construisez la suite de votre parcours.</h1>
        <p class="text-text-muted">
            Rencontrez des étudiants et des entreprises, partagez vos projets et découvrez de nouvelles
            opportunités.
        </p>
    </header>

    <div class="grid gap-5">
        {#if step === 'choice'}
            <section class={card} aria-labelledby="choice-title">
                <h2 id="choice-title" class={title}>Bienvenue sur Colibry</h2>
                <p class={subtitle}>Que souhaitez-vous faire ?</p>

                <div class={choiceGrid}>
                    <button
                        class={buttonPrimary}
                        type="button"
                        onclick={() => {
                            intent = 'signin';
                            goTo('form');
                        }}
                    >
                        Se connecter
                    </button>

                    <button
                        class={buttonSecondary}
                        type="button"
                        onclick={() => {
                            intent = 'register';
                            goTo('role');
                        }}
                    >
                        Créer un compte
                    </button>
                </div>
            </section>
        {:else if step === 'role'}
            <section class={card} aria-labelledby="role-title">
                <button class={backButton} type="button" onclick={() => goTo('choice')}>
                    ← Retour
                </button>

                <h2 id="role-title" class={title}>Choisissez votre profil</h2>
                <p class={subtitle}>Sélectionnez le type de compte à créer.</p>

                <div class={choiceGrid}>
                    <button class={buttonSecondary} type="button" onclick={startStudentRegistration}>
                        Étudiant·e
                    </button>
                    <button class={buttonSecondary} type="button" onclick={startCompanyRegistration}>
                        Entreprise / employeur
                    </button>
                </div>
            </section>
        {:else if intent === 'signin'}
            <section class={card} aria-labelledby="login-title">
                <button class={backButton} type="button" onclick={() => goTo('choice')}>
                    ← Retour
                </button>

                <h2 id="login-title" class={title}>Connexion</h2>
                <p class={subtitle}>Heureux de vous revoir.</p>

                <form
                    class={formClass}
                    method="POST"
                    action="?/signInEmail"
                    use:enhance={handleSubmit}
                    novalidate
                    oninput={clearError}
                >
                    {@render requiredNote()}
                    {@render fieldLabel('login-email', 'Adresse e-mail')}
                    <input class={input}
                        id="login-email"
                        {...errorProps('login-email')}
                        name="email"
                        type="email"
                        autocomplete="email"
                        required
                    />

                    {@render fieldLabel('login-password', 'Mot de passe')}
                    <div class="relative">
                        <input class={[input, 'w-full pr-24']}
                            id="login-password"
                            {...errorProps('login-password')}
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autocomplete="current-password"
                            required
                        />
                        <button
                            type="button"
                            class="absolute inset-y-0 right-0 cursor-pointer border-0 bg-transparent px-3 text-sm font-bold text-primary hover:underline"
                            aria-controls="login-password"
                            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                            onclick={() => (showPassword = !showPassword)}
                        >
                            {showPassword ? 'Masquer' : 'Afficher'}
                        </button>
                    </div>

                    <button class={buttonPrimary} type="submit">Se connecter</button>
                </form>
            </section>
        {:else}
            <section class={card} aria-labelledby="register-title">
                <button class={backButton} type="button" onclick={() => goTo('role')}>
                    ← Changer de profil
                </button>

                <h2 id="register-title" class={title}>
                    {role === 'student' ? 'Créer un compte étudiant' : 'Créer un compte entreprise'}
                </h2>

                {#if role === 'student'}
                    <StudentRegistration />
                {:else}
                    <CompanyRegistration />
                {/if}
            </section>
        {/if}
    </div>

    {#if form?.message}
        <p class="col-start-2 -mt-2 rounded-[0.6rem] border border-error/35 bg-[color-mix(in_srgb,var(--color-error)_8%,white)] px-4 py-[0.8rem] text-error max-[761px]:col-start-1" role="alert">{form.message}</p>
    {/if}
</main>