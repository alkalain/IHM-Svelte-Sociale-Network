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
    // Classes Tailwind partagées
    const card =
        'rounded-[1.25rem] border border-border bg-surface p-[clamp(1.25rem,4vw,2rem)] shadow-[0_1rem_2.5rem_rgb(19_17_12/7%)]';
    const title = 'm-0 font-sans text-[1.7rem] font-normal';
    const subtitle = 'mt-1 mb-6 text-text-muted';
    const choiceGrid = 'mt-5 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-3';
    const formClass = 'grid gap-3';
    const label = 'text-[0.92rem] font-bold';
    const input =
        'min-h-[2.8rem] w-full rounded-[0.55rem] border border-border bg-white px-[0.8rem] py-[0.65rem] text-text [font:inherit] focus:border-accent focus:outline-3 focus:outline-accent/20';
    const fieldsetClass = 'mx-0 my-3 grid gap-[0.65rem] rounded-xl border border-border p-4';
    const legend = 'px-[0.4rem] text-[0.92rem] font-bold text-primary';
    const stepControls = 'mt-4 flex justify-between gap-3';
    const button =
        'mt-2 min-h-[2.9rem] cursor-pointer rounded-[0.6rem] px-4 py-[0.7rem] font-bold transition-[background-color,translate] duration-150 ease-[ease] hover:-translate-y-px focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent';
    const buttonPrimary = `${button} border-0 bg-primary text-white hover:bg-primary-hover`;
    const buttonSecondary = `${button} border border-primary bg-transparent text-primary hover:bg-primary/8`;
    const backButton =
        'mb-4 cursor-pointer border-0 bg-transparent p-0 font-bold text-primary hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent';
</script>

<svelte:head>
    <title>Connexion | Colibry</title>
    <meta name="description" content="Connectez-vous ou créez votre compte Colibry." />
</svelte:head>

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
                            step = 'form';
                        }}
                    >
                        Se connecter
                    </button>

                    <button
                        class={buttonSecondary}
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
            <section class={card} aria-labelledby="role-title">
                <button class={backButton} type="button" onclick={() => (step = 'choice')}>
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
                <button class={backButton} type="button" onclick={() => (step = 'choice')}>
                    ← Retour
                </button>

                <h2 id="login-title" class={title}>Connexion</h2>
                <p class={subtitle}>Heureux de vous revoir.</p>

                <form class={formClass} method="POST" action="?/signInEmail" use:enhance>
                    <label class={label} for="login-email">Adresse e-mail</label>
                    <input class={input}
                        id="login-email"
                        name="email"
                        type="email"
                        autocomplete="email"
                        required
                    />

                    <label class={label} for="login-password">Mot de passe</label>
                    <input class={input}
                        id="login-password"
                        name="password"
                        type="password"
                        autocomplete="current-password"
                        required
                    />

                    <button class={buttonPrimary} type="submit">Se connecter</button>
                </form>
            </section>
        {:else}
            <section class={card} aria-labelledby="register-title">
                <button class={backButton} type="button" onclick={() => (step = 'role')}>
                    ← Changer de profil
                </button>

                <h2 id="register-title" class={title}>
                    {role === 'student' ? 'Créer un compte étudiant' : 'Créer un compte entreprise'}
                </h2>

                {#if role === 'student'}
                    <form class={formClass}
                        method="POST"
                        action="?/signUpEmail"
                        use:enhance
                        bind:this={studentForm}
                    >
                        <input type="hidden" name="role" value="student" />

                        <p class="m-0 font-bold">Étape {studentStep} sur 3</p>
                        <progress
                            class="w-full accent-primary"
                            value={studentStep}
                            max="3"
                            aria-label="Progression de l’inscription"
                        ></progress>

                        <fieldset class={fieldsetClass} data-step="1" hidden={studentStep !== 1}>
                            <legend class={legend}>Vos identifiants</legend>

                            <label class={label} for="student-first-name">Prénom</label>
                            <input class={input}
                                id="student-first-name"
                                name="firstName"
                                autocomplete="given-name"
                                required={studentStep === 1}
                            />

                            <label class={label} for="student-last-name">Nom</label>
                            <input class={input}
                                id="student-last-name"
                                name="lastName"
                                autocomplete="family-name"
                                required={studentStep === 1}
                            />

                            <label class={label} for="student-email">Adresse e-mail</label>
                            <input class={input}
                                id="student-email"
                                name="email"
                                type="email"
                                autocomplete="email"
                                required={studentStep === 1}
                            />

                            <label class={label} for="student-password">Mot de passe</label>
                            <input class={input}
                                id="student-password"
                                name="password"
                                type="password"
                                autocomplete="new-password"
                                minlength="8"
                                required={studentStep === 1}
                            />

                            <button class={buttonPrimary} type="button" onclick={nextStudentStep}>
                                Suivant
                            </button>
                        </fieldset>

                        <fieldset class={fieldsetClass} data-step="2" hidden={studentStep !== 2}>
                            <legend class={legend}>Votre formation</legend>

                            <label class={label} for="institution">Établissement</label>
                            <input class={input}
                                id="institution"
                                name="institution"
                                required={studentStep === 2}
                            />

                            <label class={label} for="education-level">Niveau d’études</label>
                            <select class={input}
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

                            <label class={label} for="field-of-study">Filière</label>
                            <input class={input}
                                id="field-of-study"
                                name="fieldOfStudy"
                                required={studentStep === 2}
                            />

                            <div class={stepControls}>
                                <button
                                    class={buttonSecondary}
                                    type="button"
                                    onclick={previousStudentStep}
                                >
                                    Précédent
                                </button>
                                <button
                                    class={buttonPrimary}
                                    type="button"
                                    onclick={nextStudentStep}
                                >
                                    Suivant
                                </button>
                            </div>
                        </fieldset>

                        <fieldset class={fieldsetClass} data-step="3" hidden={studentStep !== 3}>
                            <legend class={legend}>Vos objectifs</legend>

                            <label class={label} for="opportunity-type">Type d’opportunité recherché</label>
                            <input class={input}
                                id="opportunity-type"
                                name="opportunityType"
                                placeholder="Stage, alternance…"
                                required={studentStep === 3}
                            />

                            <label class={label} for="opportunity-period">Période recherchée</label>
                            <input class={input}
                                id="opportunity-period"
                                name="opportunityPeriod"
                                placeholder="Ex. printemps 2027"
                                required={studentStep === 3}
                            />

                            <label class={label} for="interests">Centres d’intérêt</label>
                            <input class={input}
                                id="interests"
                                name="interests"
                                placeholder="Séparez-les par des virgules"
                            />

                            <label class={label} for="introduction">Brève présentation</label>
                            <textarea class={input}
                                id="introduction"
                                name="introduction"
                                rows="3"
                                maxlength="500"
                                required={studentStep === 3}
                            ></textarea>

                            <div class={stepControls}>
                                <button
                                    class={buttonSecondary}
                                    type="button"
                                    onclick={previousStudentStep}
                                >
                                    Précédent
                                </button>
                                <button class={buttonPrimary} type="submit">
                                    Créer mon compte
                                </button>
                            </div>
                        </fieldset>
                    </form>
                {:else}
                    <form class={formClass} method="POST" action="?/signUpEmail" use:enhance>
                        <input type="hidden" name="role" value="company" />

                        <label class={label} for="company-contact">Nom du contact</label>
                        <input class={input}
                            id="company-contact"
                            name="name"
                            autocomplete="name"
                            required
                        />

                        <fieldset class={fieldsetClass}>
                            <legend class={legend}>Votre entreprise</legend>

                            <label class={label} for="company-name">Nom de l’entreprise</label>
                            <input class={input}
                                id="company-name"
                                name="companyName"
                                autocomplete="organization"
                                required
                            />

                            <label class={label} for="company-id">Votre matricule</label>
                            <input class={input}
                                id="company-id"
                                name="companyId"
                                type="text"
                                autocomplete="off"
                                required
                            />
                        </fieldset>

                        <label class={label} for="company-email">Adresse e-mail</label>
                        <input class={input}
                            id="company-email"
                            name="email"
                            type="email"
                            autocomplete="email"
                            required
                        />

                        <label class={label} for="company-password">Mot de passe</label>
                        <input class={input}
                            id="company-password"
                            name="password"
                            type="password"
                            autocomplete="new-password"
                            minlength="8"
                            required
                        />

                        <button class={buttonPrimary} type="submit">Créer mon compte</button>
                    </form>
                {/if}
            </section>
        {/if}
    </div>

    {#if form?.message}
        <p class="col-start-2 -mt-2 rounded-[0.6rem] border border-error/35 bg-[color-mix(in_srgb,var(--color-error)_8%,white)] px-4 py-[0.8rem] text-error max-[761px]:col-start-1" role="alert">{form.message}</p>
    {/if}
</main>