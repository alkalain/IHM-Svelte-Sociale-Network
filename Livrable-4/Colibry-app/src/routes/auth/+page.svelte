<script lang="ts">
    import { enhance } from '$app/forms';
    import type { ActionData } from './$types';

    type Step = 'choice' | 'role' | 'form';
    type Intent = 'signin' | 'register';
    type Role = 'student' | 'company';
    type StudentStep = 1 | 2 | 3;

    let { form }: { form: ActionData } = $props();

    let step = $state<Step>('choice');
    let intent = $state<Intent>('signin');
    let role = $state<Role>('student');
    let studentStep = $state<StudentStep>(1);
    let studentForm: HTMLFormElement | undefined;

    function nextStudentStep() {
        if (!studentForm) return;

        const controls = studentForm.querySelectorAll<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >(
            `[data-step="${studentStep}"] input, [data-step="${studentStep}"] select, [data-step="${studentStep}"] textarea`
        );

        for (const control of controls) {
            if (!control.reportValidity()) return;
        }

        if (studentStep === 1) studentStep = 2;
        else if (studentStep === 2) studentStep = 3;
    }

    function previousStudentStep() {
        if (studentStep === 3) studentStep = 2;
        else if (studentStep === 2) studentStep = 1;
    }

    function startStudentRegistration() {
        role = 'student';
        studentStep = 1;
        step = 'form';
    }

    function startCompanyRegistration() {
        role = 'company';
        step = 'form';
    }
</script>

<svelte:head>
    <title>Connexion | Colibry</title>
    <meta name="description" content="Connectez-vous ou créez votre compte Colibry." />
</svelte:head>

<main class="auth-page">
    <header class="intro">
        <a class="brand" href="/" aria-label="Colibry, accueil">Colibry</a>
        <p class="eyebrow">Le réseau qui fait éclore les idées</p>
        <h1>Construisez la suite de votre parcours.</h1>
        <p>
            Rencontrez des étudiants et des entreprises, partagez vos projets et découvrez de nouvelles
            opportunités.
        </p>
    </header>

    <div class="forms">
        {#if step === 'choice'}
            <section class="card" aria-labelledby="choice-title">
                <h2 id="choice-title">Bienvenue sur Colibry</h2>
                <p class="subtitle">Que souhaitez-vous faire ?</p>

                <div class="choice-grid">
                    <button
                        class="button button-primary"
                        type="button"
                        onclick={() => {
                            intent = 'signin';
                            step = 'form';
                        }}
                    >
                        Se connecter
                    </button>

                    <button
                        class="button button-secondary"
                        type="button"
                        onclick={() => {
                            intent = 'register';
                            step = 'role';
                        }}
                    >
                        Créer un compte
                    </button>
                </div>
            </section>
        {:else if step === 'role'}
            <section class="card" aria-labelledby="role-title">
                <button class="back-button" type="button" onclick={() => (step = 'choice')}>
                    ← Retour
                </button>

                <h2 id="role-title">Choisissez votre profil</h2>
                <p class="subtitle">Sélectionnez le type de compte à créer.</p>

                <div class="choice-grid">
                    <button class="button button-secondary" type="button" onclick={startStudentRegistration}>
                        Étudiant·e
                    </button>
                    <button class="button button-secondary" type="button" onclick={startCompanyRegistration}>
                        Entreprise / employeur
                    </button>
                </div>
            </section>
        {:else if intent === 'signin'}
            <section class="card" aria-labelledby="login-title">
                <button class="back-button" type="button" onclick={() => (step = 'choice')}>
                    ← Retour
                </button>

                <h2 id="login-title">Connexion</h2>
                <p class="subtitle">Heureux de vous revoir.</p>

                <form method="POST" action="?/signInEmail" use:enhance>
                    <label for="login-email">Adresse e-mail</label>
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        autocomplete="email"
                        required
                    />

                    <label for="login-password">Mot de passe</label>
                    <input
                        id="login-password"
                        name="password"
                        type="password"
                        autocomplete="current-password"
                        required
                    />

                    <button class="button button-primary" type="submit">Se connecter</button>
                </form>
            </section>
        {:else}
            <section class="card register-card" aria-labelledby="register-title">
                <button class="back-button" type="button" onclick={() => (step = 'role')}>
                    ← Changer de profil
                </button>

                <h2 id="register-title">
                    {role === 'student' ? 'Créer un compte étudiant' : 'Créer un compte entreprise'}
                </h2>

                {#if role === 'student'}
                    <form
                        method="POST"
                        action="?/signUpEmail"
                        use:enhance
                        bind:this={studentForm}
                    >
                        <input type="hidden" name="role" value="student" />

                        <p class="step-label">Étape {studentStep} sur 3</p>
                        <progress
                            value={studentStep}
                            max="3"
                            aria-label="Progression de l’inscription"
                        ></progress>

                        <fieldset data-step="1" hidden={studentStep !== 1}>
                            <legend>Vos identifiants</legend>

                            <label for="student-first-name">Prénom</label>
                            <input
                                id="student-first-name"
                                name="firstName"
                                autocomplete="given-name"
                                required={studentStep === 1}
                            />

                            <label for="student-last-name">Nom</label>
                            <input
                                id="student-last-name"
                                name="lastName"
                                autocomplete="family-name"
                                required={studentStep === 1}
                            />

                            <label for="student-email">Adresse e-mail</label>
                            <input
                                id="student-email"
                                name="email"
                                type="email"
                                autocomplete="email"
                                required={studentStep === 1}
                            />

                            <label for="student-password">Mot de passe</label>
                            <input
                                id="student-password"
                                name="password"
                                type="password"
                                autocomplete="new-password"
                                minlength="8"
                                required={studentStep === 1}
                            />

                            <button class="button button-primary" type="button" onclick={nextStudentStep}>
                                Suivant
                            </button>
                        </fieldset>

                        <fieldset data-step="2" hidden={studentStep !== 2}>
                            <legend>Votre formation</legend>

                            <label for="institution">Établissement</label>
                            <input
                                id="institution"
                                name="institution"
                                required={studentStep === 2}
                            />

                            <label for="education-level">Niveau d’études</label>
                            <select
                                id="education-level"
                                name="educationLevel"
                                required={studentStep === 2}
                            >
                                <option value="" disabled>Choisir un niveau</option>
                                <option value="Bac">Baccalauréat</option>
                                <option value="Bac+2">Bac +2</option>
                                <option value="Bac+3">Bac +3 / Licence</option>
                                <option value="Bac+5">Bac +5 / Master</option>
                                <option value="Doctorat">Doctorat</option>
                                <option value="Autre">Autre</option>
                            </select>

                            <label for="field-of-study">Filière</label>
                            <input
                                id="field-of-study"
                                name="fieldOfStudy"
                                required={studentStep === 2}
                            />

                            <div class="step-controls">
                                <button
                                    class="button button-secondary"
                                    type="button"
                                    onclick={previousStudentStep}
                                >
                                    Précédent
                                </button>
                                <button
                                    class="button button-primary"
                                    type="button"
                                    onclick={nextStudentStep}
                                >
                                    Suivant
                                </button>
                            </div>
                        </fieldset>

                        <fieldset data-step="3" hidden={studentStep !== 3}>
                            <legend>Vos objectifs</legend>

                            <label for="opportunity-type">Type d’opportunité recherché</label>
                            <input
                                id="opportunity-type"
                                name="opportunityType"
                                placeholder="Stage, alternance…"
                                required={studentStep === 3}
                            />

                            <label for="opportunity-period">Période recherchée</label>
                            <input
                                id="opportunity-period"
                                name="opportunityPeriod"
                                placeholder="Ex. printemps 2027"
                                required={studentStep === 3}
                            />

                            <label for="interests">Centres d’intérêt</label>
                            <input
                                id="interests"
                                name="interests"
                                placeholder="Séparez-les par des virgules"
                            />

                            <label for="introduction">Brève présentation</label>
                            <textarea
                                id="introduction"
                                name="introduction"
                                rows="3"
                                maxlength="500"
                                required={studentStep === 3}
                            ></textarea>

                            <div class="step-controls">
                                <button
                                    class="button button-secondary"
                                    type="button"
                                    onclick={previousStudentStep}
                                >
                                    Précédent
                                </button>
                                <button class="button button-primary" type="submit">
                                    Créer mon compte
                                </button>
                            </div>
                        </fieldset>
                    </form>
                {:else}
                    <form method="POST" action="?/signUpEmail" use:enhance>
                        <input type="hidden" name="role" value="company" />

                        <label for="company-contact">Nom du contact</label>
                        <input
                            id="company-contact"
                            name="name"
                            autocomplete="name"
                            required
                        />

                        <fieldset>
                            <legend>Votre entreprise</legend>

                            <label for="company-name">Nom de l’entreprise</label>
                            <input
                                id="company-name"
                                name="companyName"
                                autocomplete="organization"
                                required
                            />

                            <label for="company-id">Votre matricule</label>
                            <input
                                id="company-id"
                                name="companyId"
                                type="text"
                                autocomplete="off"
                                required
                            />
                        </fieldset>

                        <label for="company-email">Adresse e-mail</label>
                        <input
                            id="company-email"
                            name="email"
                            type="email"
                            autocomplete="email"
                            required
                        />

                        <label for="company-password">Mot de passe</label>
                        <input
                            id="company-password"
                            name="password"
                            type="password"
                            autocomplete="new-password"
                            minlength="8"
                            required
                        />

                        <button class="button button-primary" type="submit">Créer mon compte</button>
                    </form>
                {/if}
            </section>
        {/if}
    </div>

    {#if form?.message}
        <p class="error-message" role="alert">{form.message}</p>
    {/if}
</main>

<style>
    .auth-page {
        width: min(1120px, calc(100% - 2rem));
        margin: 0 auto;
        padding: clamp(2rem, 7vw, 5rem) 0;
        display: grid;
        grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
        gap: clamp(2rem, 6vw, 5rem);
        align-items: start;
    }

    .intro {
        position: sticky;
        top: 2rem;
        padding: 1rem 0;
        max-width: 28rem;
    }

    .brand {
        color: var(--color-primary);
        font-family: var(--font-logo);
        font-size: 2rem;
        text-decoration: none;
    }

    .eyebrow {
        margin: 2rem 0 0.5rem;
        color: var(--color-accent);
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
    }

    .intro h1 {
        margin: 0;
        font-family: var(--font-sans);
        font-size: clamp(2.2rem, 4vw, 3.5rem);
        font-weight: 400;
        line-height: 1.1;
    }

    .intro > p:last-child,
    .subtitle {
        color: var(--color-text-muted);
    }

    .forms {
        display: grid;
        gap: 1.25rem;
    }

    .card {
        padding: clamp(1.25rem, 4vw, 2rem);
        border: 1px solid var(--color-border);
        border-radius: 1.25rem;
        background: var(--color-surface);
        box-shadow: 0 1rem 2.5rem rgb(19 17 12 / 7%);
    }

    .card h2 {
        margin: 0;
        font-family: var(--font-sans);
        font-size: 1.7rem;
        font-weight: 400;
    }

    .subtitle {
        margin: 0.25rem 0 1.5rem;
    }

    .choice-grid,
    form {
        display: grid;
        gap: 0.75rem;
    }

    .choice-grid {
        grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
        margin-top: 1.25rem;
    }

    label,
    legend {
        font-size: 0.92rem;
        font-weight: 700;
    }

    input,
    select,
    textarea {
        width: 100%;
        min-height: 2.8rem;
        padding: 0.65rem 0.8rem;
        border: 1px solid var(--color-border);
        border-radius: 0.55rem;
        background: white;
        color: var(--color-text);
        font: inherit;
    }

    textarea {
        resize: vertical;
    }

    input:focus,
    select:focus,
    textarea:focus {
        border-color: var(--color-accent);
        outline: 3px solid color-mix(in srgb, var(--color-accent) 20%, transparent);
    }

    fieldset {
        display: grid;
        gap: 0.65rem;
        margin: 0.75rem 0;
        padding: 1rem;
        border: 1px solid var(--color-border);
        border-radius: 0.75rem;
    }

    fieldset[hidden] {
        display: none;
    }

    legend {
        padding: 0 0.4rem;
        color: var(--color-primary);
    }

    .step-label {
        margin: 0;
        font-weight: 700;
    }

    progress {
        width: 100%;
        accent-color: var(--color-primary);
    }

    .step-controls {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        margin-top: 1rem;
    }

    .button {
        min-height: 2.9rem;
        margin-top: 0.5rem;
        padding: 0.7rem 1rem;
        border: 0;
        border-radius: 0.6rem;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
        transition: background-color 150ms ease, transform 150ms ease;
    }

    .button:hover {
        transform: translateY(-1px);
    }

    .button:focus-visible,
    .back-button:focus-visible {
        outline: 3px solid var(--color-accent);
        outline-offset: 3px;
    }

    .button-primary {
        background: var(--color-primary);
        color: white;
    }

    .button-primary:hover {
        background: var(--color-primary-hover);
    }

    .button-secondary {
        border: 1px solid var(--color-primary);
        background: transparent;
        color: var(--color-primary);
    }

    .button-secondary:hover {
        background: color-mix(in srgb, var(--color-primary) 8%, transparent);
    }

    .back-button {
        margin-bottom: 1rem;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--color-primary);
        font: inherit;
        font-weight: 700;
        cursor: pointer;
    }

    .back-button:hover {
        text-decoration: underline;
    }

    .error-message {
        grid-column: 2;
        margin: -0.5rem 0 0;
        padding: 0.8rem 1rem;
        border: 1px solid color-mix(in srgb, var(--color-error) 35%, transparent);
        border-radius: 0.6rem;
        background: color-mix(in srgb, var(--color-error) 8%, white);
        color: var(--color-error);
    }

    @media (max-width: 760px) {
        .auth-page {
            grid-template-columns: 1fr;
        }

        .intro {
            position: static;
            padding-bottom: 0;
        }

        .eyebrow {
            margin-top: 1rem;
        }

        .error-message {
            grid-column: 1;
        }
    }
</style>