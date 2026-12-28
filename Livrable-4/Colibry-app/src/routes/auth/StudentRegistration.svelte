<script lang="ts">
    import { enhance } from '$app/forms';
    import type { SubmitFunction } from './$types';
    import {
        formClass, label, input, fieldsetClass, legend, stepControls, buttonPrimary, buttonSecondary
    } from './styles';

    type StudentStep = 1 | 2 | 3 | 4 | 5;

    const opportunityTypes = ['Stage', 'Alternance', 'CDD', 'CDI', 'VIE'];
    const months = [
        'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    const defaultInterests = [
        'Développement web', 'Data et IA', 'Design', 'Marketing', 'Communication',
        'Finance', 'Entrepreneuriat', 'Ingénierie', 'Santé', 'Développement durable'
    ];
    const fieldsOfStudy = [
        'Informatique', 'Mathématiques', 'Physique', 'Chimie', 'Biologie',
        'Génie civil', 'Génie mécanique', 'Génie électrique', 'Génie industriel', 'Data science',
        'Cybersécurité', 'Droit', 'Économie', 'Gestion', 'Marketing',
        'Communication', 'Design', 'Psychologie', 'Langues étrangères', 'Santé'
    ];
    const today = new Date();
    const years = Array.from({ length: 6 }, (_, i) => String(today.getFullYear() + i));

    let showPassword = $state(false);
    let studentStep = $state<StudentStep>(1);
    let studentForm: HTMLFormElement | undefined;
    let startMonth = $state('');
    let startYear = $state('');
    let interests = $state<string[]>([]);
    let interestOptions = $state([...defaultInterests]);
    let newInterest = $state('');
    let interestMessage = $state('');
    let introduction = $state('');

    // Compare sans tenir compte des majuscules, accents, espaces et tirets
    const normalize = (text: string) =>
        text
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .replace(/[\s-]+/g, '');

    function addInterest() {
        const messages: string[] = [];

        // La virgule sépare les centres d'intérêt à l'enregistrement
        for (const part of newInterest.split(',')) {
            const value = part.trim().replace(/\s+/g, ' ');
            if (!normalize(value)) continue;

            const existing = interestOptions.find((option) => normalize(option) === normalize(value));
            const interest = existing ?? value;

            if (!existing) interestOptions = [...interestOptions, interest];
            if (!interests.includes(interest)) interests = [...interests, interest];

            messages.push(
                existing
                    ? `« ${interest} » est déjà dans la liste : il est sélectionné.`
                    : `« ${interest} » a été ajouté et sélectionné.`
            );
        }

        interestMessage = messages.join(' ');
        newInterest = '';
    }

    let fieldOfStudy = $state('');
    let fieldSearch = $state('');
    let fieldListOpen = $state(false);
    let activeField = $state(0);
    let fieldInput: HTMLInputElement | undefined = $state();

    // Une fois la filière choisie, la liste complète est de nouveau proposée
    let matchingFields = $derived(
        fieldsOfStudy.filter(
            (item) => fieldOfStudy || normalize(item).includes(normalize(fieldSearch))
        )
    );

    function setField(search: string, value: string) {
        fieldSearch = search;
        fieldOfStudy = value;
        // Un texte libre ne suffit pas : il faut choisir une filière de la liste
        fieldInput?.setCustomValidity(
            search && !value ? 'Choisissez une filière dans la liste.' : ''
        );
    }

    function searchField(search: string) {
        const exact = fieldsOfStudy.find((item) => normalize(item) === normalize(search));
        setField(search, exact ?? '');
        activeField = 0;
        fieldListOpen = true;
    }

    function selectField(value: string) {
        setField(value, value);
        fieldListOpen = false;
        delete errors['field-of-study'];
    }

    function onFieldKeydown(event: KeyboardEvent) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const count = matchingFields.length;
            if (!fieldListOpen) fieldListOpen = true;
            else if (count) {
                activeField = (activeField + (event.key === 'ArrowDown' ? 1 : count - 1)) % count;
                document
                    .getElementById(`field-option-${activeField}`)
                    ?.scrollIntoView({ block: 'nearest' });
            }
        } else if (event.key === 'Enter' && fieldListOpen && matchingFields[activeField]) {
            event.preventDefault();
            selectField(matchingFields[activeField]);
        } else if (event.key === 'Escape') {
            event.preventDefault();
            fieldListOpen = false;
        }
    }

    // Pour l'année en cours, les mois déjà passés ne sont pas proposés
    const isPastMonth = (index: number) =>
        startYear === years[0] && index < today.getMonth();
    // Messages d'erreur, indexés par l'id du champ
    let errors = $state<Record<string, string>>({});

    type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

    function errorMessage(field: Field) {
        const { validity } = field;
        if (validity.valueMissing) {
            return field instanceof HTMLSelectElement
                ? 'Veuillez choisir une option.'
                : 'Ce champ est obligatoire.';
        }
        if (validity.typeMismatch || (validity.patternMismatch && field.type === 'email'))
            return 'Saisissez une adresse e-mail valide.';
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

    const handleSubmit: SubmitFunction = ({ cancel, formElement }) => {
        // La touche Entrée avant la dernière étape équivaut au bouton « Suivant »
        if (studentStep < 5) {
            cancel();
            nextStudentStep();
        } else if (!validate(formElement)) {
            cancel();
        }

        // Après la création du compte, l'accueil est chargé entièrement
        return async ({ result, update }) => {
            if (result.type === 'redirect') window.location.assign(result.location);
            else await update();
        };
    };

    function nextStudentStep() {
        if (!studentForm) return;

        const current = studentForm.querySelector(`[data-step="${studentStep}"]`);
        if (!current || !validate(current)) return;

        // Ne pas perdre un centre d'intérêt saisi mais pas encore ajouté
        if (studentStep === 4) addInterest();

        if (studentStep < 5) studentStep = (studentStep + 1) as StudentStep;
    }

    function previousStudentStep() {
        errors = {};
        if (studentStep > 1) studentStep = (studentStep - 1) as StudentStep;
    }

    function errorProps(id: string) {
        return {
            'aria-invalid': errors[id] ? true : undefined,
            'aria-describedby': errors[id] ? `${id}-error` : undefined
        };
    }
</script>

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

<form
    class={formClass}
    method="POST"
    action="?/signUpEmail"
    use:enhance={handleSubmit}
    novalidate
    oninput={clearError}
    bind:this={studentForm}
>
    {@render requiredNote()}
    <input type="hidden" name="role" value="student" />

    <p class="m-0 font-bold">Étape {studentStep} sur 5</p>
    <progress
        class="w-full accent-primary"
        value={studentStep}
        max="5"
        aria-label="Progression de l’inscription"
    ></progress>

    <fieldset class={fieldsetClass} data-step="1" hidden={studentStep !== 1}>
        <legend class={legend}>Vos identifiants</legend>

        {@render fieldLabel('student-first-name', 'Prénom')}
        <input class={input}
            id="student-first-name"
            {...errorProps('student-first-name')}
            name="firstName"
            autocomplete="given-name"
            required={studentStep === 1}
        />

        {@render fieldLabel('student-last-name', 'Nom')}
        <input class={input}
            id="student-last-name"
            {...errorProps('student-last-name')}
            name="lastName"
            autocomplete="family-name"
            required={studentStep === 1}
        />

        {@render fieldLabel('student-email', 'Adresse e-mail')}
        <input class={input}
            id="student-email"
            {...errorProps('student-email')}
            name="email"
            type="email" pattern={'[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}'}
            autocomplete="email"
            required={studentStep === 1}
        />

        {@render fieldLabel('student-password', 'Mot de passe')}
        <div class="relative">
            <input class={[input, 'w-full pr-24']}
                id="student-password"
                {...errorProps('student-password')}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autocomplete="new-password"
                minlength="8"
                required={studentStep === 1}
            />
            <button
                type="button"
                class="absolute inset-y-0 right-0 cursor-pointer border-0 bg-transparent px-3 text-sm font-bold text-primary hover:underline"
                aria-controls="student-password"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                onclick={() => (showPassword = !showPassword)}
            >
                {showPassword ? 'Masquer' : 'Afficher'}
            </button>
        </div>

        <button class={buttonPrimary} type="button" onclick={nextStudentStep}>
            Suivant
        </button>
    </fieldset>

    <fieldset class={fieldsetClass} data-step="2" hidden={studentStep !== 2}>
        <legend class={legend}>Votre formation</legend>

        {@render fieldLabel('institution', 'Établissement')}
        <input class={input}
            id="institution"
            {...errorProps('institution')}
            name="institution"
            required={studentStep === 2}
        />

        {@render fieldLabel('education-level', 'Niveau d’études')}
        <select class={input}
            id="education-level"
            {...errorProps('education-level')}
            name="educationLevel"
            required={studentStep === 2}
        >
            <option value="" disabled selected>Choisir un niveau</option>
            <option value="Bac">Baccalauréat</option>
            <option value="Bac+2">Bac +2</option>
            <option value="Bac+3">Bac +3 / Licence</option>
            <option value="Bac+5">Bac +5 / Master</option>
            <option value="Doctorat">Doctorat</option>
            <option value="Autre">Autre</option>
        </select>

        {@render fieldLabel('field-of-study', 'Filière')}
        <div class="relative">
            <input class={input}
                id="field-of-study"
                {...errorProps('field-of-study')}
                role="combobox"
                aria-expanded={fieldListOpen}
                aria-controls="field-of-study-list"
                aria-autocomplete="list"
                aria-activedescendant={fieldListOpen && matchingFields.length
                    ? `field-option-${activeField}`
                    : undefined}
                autocomplete="off"
                placeholder="Rechercher votre filière"
                bind:this={fieldInput}
                value={fieldSearch}
                oninput={(event) => searchField(event.currentTarget.value)}
                onfocus={() => {
                    activeField = 0;
                    fieldListOpen = true;
                }}
                onclick={() => (fieldListOpen = true)}
                onblur={() => (fieldListOpen = false)}
                onkeydown={onFieldKeydown}
                required={studentStep === 2}
            />
            <ul
                id="field-of-study-list"
                class="absolute inset-x-0 top-full z-20 m-0 mt-1 max-h-60 list-none overflow-y-auto rounded-[0.55rem] border border-border bg-white p-1 shadow-lg"
                role="listbox"
                aria-label="Filières"
                hidden={!fieldListOpen}
            >
                {#each matchingFields as item, index (item)}
                    <!-- svelte-ignore a11y_click_events_have_key_events (clavier géré par le champ) -->
                    <li
                        id="field-option-{index}"
                        class={[
                            'cursor-pointer rounded-md px-3 py-2 hover:bg-primary/8',
                            index === activeField && 'bg-primary/8',
                            item === fieldOfStudy && 'font-bold text-primary'
                        ]}
                        role="option"
                        aria-selected={item === fieldOfStudy}
                        onmousedown={(event) => event.preventDefault()}
                        onclick={() => selectField(item)}
                    >
                        {item}
                    </li>
                {:else}
                    <li class="px-3 py-2 text-sm text-text-muted" role="presentation">
                        Aucune filière trouvée.
                    </li>
                {/each}
            </ul>
        </div>
        <input type="hidden" name="fieldOfStudy" value={fieldOfStudy} />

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

        {@render fieldLabel('opportunity-type', 'Type d’opportunité recherché')}
        <select class={input}
            id="opportunity-type"
            {...errorProps('opportunity-type')}
            name="opportunityType"
            required={studentStep === 3}
        >
            <option value="" disabled selected>Choisir un type</option>
            {#each opportunityTypes as type (type)}
                <option value={type}>{type}</option>
            {/each}
        </select>

        {@render fieldLabel('start-month', 'Mois de début')}
        <select class={input}
            id="start-month"
            {...errorProps('start-month')}
            bind:value={startMonth}
            required={studentStep === 3}
        >
            <option value="" disabled>Choisir un mois</option>
            {#each months as month, index (month)}
                <option value={month} disabled={isPastMonth(index)}>{month}</option>
            {/each}
        </select>

        {@render fieldLabel('start-year', 'Année de début')}
        <select class={input}
            id="start-year"
            {...errorProps('start-year')}
            bind:value={startYear}
            onchange={() => {
                if (isPastMonth(months.indexOf(startMonth))) startMonth = '';
            }}
            required={studentStep === 3}
        >
            <option value="" disabled>Choisir une année</option>
            {#each years as year (year)}
                <option value={year}>{year}</option>
            {/each}
        </select>
        <input type="hidden" name="opportunityPeriod" value="{startMonth} {startYear}" />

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

    <fieldset class={fieldsetClass} data-step="4" hidden={studentStep !== 4}>
        <legend class={legend}>Centres d’intérêt</legend>

        <div class="flex flex-wrap gap-2">
            {#each interestOptions as interest (interest)}
                <label class="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-sm has-checked:border-primary has-checked:bg-primary/8">
                    <input
                        class="rounded border-border text-primary focus:ring-accent"
                        type="checkbox"
                        value={interest}
                        bind:group={interests}
                    />
                    {interest}
                </label>
            {/each}
        </div>

        <label class={label} for="new-interest">Ajouter un centre d’intérêt</label>
        <div class="flex gap-2">
            <input
                class={input}
                id="new-interest"
                maxlength="40"
                bind:value={newInterest}
                onkeydown={(event) => {
                    if (event.key !== 'Enter') return;
                    event.preventDefault();
                    addInterest();
                }}
            />
            <button class="{buttonSecondary} mt-0!" type="button" onclick={addInterest}>
                Ajouter
            </button>
        </div>
        <p class="m-0 text-sm text-text-muted" aria-live="polite">{interestMessage}</p>
        <input type="hidden" name="interests" value={interests.join(', ')} />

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
                {interests.length || newInterest.trim() ? 'Suivant' : 'Passer'}
            </button>
        </div>
    </fieldset>

    <fieldset class={fieldsetClass} data-step="5" hidden={studentStep !== 5}>
        <legend class={legend}>Votre présentation</legend>

        {@render fieldLabel('introduction', 'Brève présentation', false)}
        <textarea class={input}
            id="introduction"
            {...errorProps('introduction')}
            name="introduction"
            rows="3"
            maxlength="500"
            bind:value={introduction}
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
                {introduction.trim() ? 'Créer mon compte' : 'Passer et créer mon compte'}
            </button>
        </div>
    </fieldset>
</form>