<script lang="ts">
    import { deserialize, enhance } from '$app/forms';
    import { tick } from 'svelte';
    import type { SubmitFunction } from './$types';
    import { companies, teams } from '#lib/company.ts';
    import {
        formClass, label, input, fieldsetClass, legend, stepControls, buttonPrimary, buttonSecondary
    } from './styles';

    const titles = [
        'Vos identifiants',
        'Votre entreprise',
        'Votre matricule',
        'Invitez votre équipe',
        'Votre équipe'
    ];

    let showPassword = $state(false);
    let step = $state(1);
    let formElement: HTMLFormElement;
    let search = $state('');
    let company = $state('');
    let matricule = $state('');
    let checking = $state(false);
    let invites = $state([{ id: 0, email: '' }]);
    let nextId = 1;
    let errors = $state<Record<string, string>>({});

    const normalize = (text: string) =>
        text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
    let results = $derived(companies.filter((name) => normalize(name).includes(normalize(search))));

    type Field = HTMLInputElement | HTMLSelectElement;

    // Vérifie les champs de l'étape affichée
    function validate() {
        const fields = [
            ...formElement.querySelectorAll<Field>(`[data-step="${step}"] :is(input, select)`)
        ];
        const invalid = fields.filter((field) => !field.validity.valid);
        errors = Object.fromEntries(
            invalid.map((field) => [
                field.id,
                field.validity.valueMissing
                    ? 'Ce champ est obligatoire.'
                    : field.validity.typeMismatch ||
                        (field.validity.patternMismatch && field.type === 'email')
                      ? 'Saisissez une adresse e-mail valide.'
                      : field.validity.tooShort
                        ? 'Saisissez au moins 8 caractères.'
                        : 'Saisissez les 6 chiffres de votre matricule.'
            ])
        );
        invalid[0]?.focus();
        return invalid.length === 0;
    }

    async function verifyMatricule() {
        const body = new FormData();
        body.set('companyId', matricule);
        checking = true;
        try {
            const response = await fetch('?/verifyMatricule', {
                method: 'POST',
                headers: { 'x-sveltekit-action': 'true' },
                body
            });
            const result = deserialize(await response.text());
            if (result.type === 'success') return true;
            errors = { matricule: 'Ce matricule n’est pas reconnu. Vérifiez les 6 chiffres.' };
        } catch {
            errors = { matricule: 'Vérification impossible. Réessayez.' };
        } finally {
            checking = false;
        }
        return false;
    }

    async function next() {
        if (checking || !validate()) return;
        if (step === 2 && !company) {
            errors = { search: 'Choisissez une entreprise dans la liste.' };
            return;
        }
        if (step === 3 && !(await verifyMatricule())) return;
        step += 1;
    }

    function previous() {
        errors = {};
        step -= 1;
    }

    async function addInvite() {
        const id = nextId++;
        invites.push({ id, email: '' });
        await tick();
        document.getElementById(`invite-${id}`)?.focus();
    }

    function skipInvites() {
        invites = [{ id: nextId++, email: '' }];
        errors = {};
        step = 5;
    }

    const submit: SubmitFunction = ({ cancel }) => {
        // La touche Entrée avant la dernière étape équivaut à « Suivant »
        if (step < 5) {
            cancel();
            next();
        } else if (!validate()) {
            cancel();
        }

        // Après la création du compte, l'accueil est chargé entièrement
        return async ({ result, update }) => {
            if (result.type === 'redirect') window.location.assign(result.location);
            else await update();
        };
    };

    function errorProps(id: string) {
        return {
            'aria-invalid': errors[id] ? true : undefined,
            'aria-describedby': errors[id] ? `${id}-error` : undefined
        };
    }
</script>

{#snippet error(id: string)}
    {#if errors[id]}
        <p id="{id}-error" class="m-0 text-sm text-error" role="alert">{errors[id]}</p>
    {/if}
{/snippet}

{#snippet back()}
    <button class={buttonSecondary} type="button" onclick={previous}>Précédent</button>
{/snippet}

<form
    class={formClass}
    method="POST"
    action="?/signUpEmail"
    use:enhance={submit}
    novalidate
    oninput={(event) => delete errors[(event.target as HTMLElement).id]}
    bind:this={formElement}
>
    <input type="hidden" name="role" value="company" />
    <input type="hidden" name="companyName" value={company} />

    <p class="m-0 font-bold" aria-live="polite">Étape {step} sur 5</p>
    <progress class="w-full accent-primary" value={step} max="5" aria-label="Progression de l’inscription"
    ></progress>

    <fieldset class={fieldsetClass} data-step="1" hidden={step !== 1}>
        <legend class={legend}>{titles[0]}</legend>

        <label class={label} for="company-email">Adresse e-mail</label>
        <input class={input} id="company-email" name="email" type="email" pattern={'[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}'} autocomplete="email" required
            {...errorProps('company-email')} />
        {@render error('company-email')}

        <label class={label} for="company-password">Mot de passe (8 caractères minimum)</label>
        <div class="relative">
            <input class={[input, 'w-full pr-24']} id="company-password" name="password" type={showPassword ? 'text' : 'password'}
                autocomplete="new-password" minlength="8" required {...errorProps('company-password')} />
            <button
                type="button"
                class="absolute inset-y-0 right-0 cursor-pointer border-0 bg-transparent px-3 text-sm font-bold text-primary hover:underline"
                aria-controls="company-password"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                onclick={() => (showPassword = !showPassword)}
            >
                {showPassword ? 'Masquer' : 'Afficher'}
            </button>
        </div>
        {@render error('company-password')}

        <button class={buttonPrimary} type="button" onclick={next}>Suivant</button>
    </fieldset>

    <fieldset class={fieldsetClass} data-step="2" hidden={step !== 2}>
        <legend class={legend}>{titles[1]}</legend>

        <label class={label} for="search">Rechercher votre entreprise</label>
        <input class={input} id="search" type="search" autocomplete="off" bind:value={search}
            {...errorProps('search')} />
        {@render error('search')}

        <div class="grid gap-2" role="radiogroup" aria-label="Entreprises">
            {#each results as name (name)}
                <label class="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-white px-3 py-2 has-checked:border-primary has-checked:bg-primary/8">
                    <input class="text-primary focus:ring-accent" type="radio" value={name}
                        bind:group={company} onchange={() => (errors = {})} />
                    {name}
                </label>
            {:else}
                <p class="m-0 text-sm text-text-muted">Aucune entreprise ne correspond à « {search} ».</p>
            {/each}
        </div>
        {#if company}
            <p class="m-0 text-sm text-text-muted">Entreprise choisie : <strong>{company}</strong></p>
        {/if}

        <div class={stepControls}>
            {@render back()}
            <button class={buttonPrimary} type="button" onclick={next}>Suivant</button>
        </div>
    </fieldset>

    <fieldset class={fieldsetClass} data-step="3" hidden={step !== 3}>
        <legend class={legend}>{titles[2]}</legend>

        <label class={label} for="matricule">Votre matricule chez {company}</label>
        <input class={input} id="matricule" name="companyId" inputmode="numeric" autocomplete="off"
            pattern={'[0-9]{6}'} maxlength="6" required bind:value={matricule}
            {...errorProps('matricule')} />
        {@render error('matricule')}

        <div class={stepControls}>
            {@render back()}
            <button class={buttonPrimary} type="button" onclick={next} disabled={checking}>
                {checking ? 'Vérification…' : 'Vérifier et continuer'}
            </button>
        </div>
    </fieldset>

    <fieldset class={fieldsetClass} data-step="4" hidden={step !== 4}>
        <legend class={legend}>{titles[3]}</legend>
        <p class="m-0 text-sm text-text-muted">Facultatif : ajoutez les e-mails de vos collègues.</p>

        {#each invites as invite, index (invite.id)}
            <div class="flex items-center gap-2">
                <input class={input} id="invite-{invite.id}" name="invite" type="email" pattern={'[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}'} autocomplete="off"
                    aria-label="E-mail du collègue {index + 1}" placeholder="collegue@exemple.com"
                    bind:value={invite.email} {...errorProps(`invite-${invite.id}`)} />
                {#if invites.length > 1}
                    <button class="cursor-pointer border-0 bg-transparent font-bold text-primary hover:underline"
                        type="button" aria-label="Retirer le collègue {index + 1}"
                        onclick={() => invites.splice(index, 1)}>Retirer</button>
                {/if}
            </div>
            {@render error(`invite-${invite.id}`)}
        {/each}
        <button class={buttonSecondary} type="button" onclick={addInvite}>Ajouter un destinataire</button>

        <div class={stepControls}>
            {@render back()}
            <button class={buttonSecondary} type="button" onclick={skipInvites}>Passer</button>
            <button class={buttonPrimary} type="button" onclick={next}>Suivant</button>
        </div>
    </fieldset>

    <fieldset class={fieldsetClass} data-step="5" hidden={step !== 5}>
        <legend class={legend}>{titles[4]}</legend>

        <label class={label} for="team">Nom de l’équipe</label>
        <select class={input} id="team" name="team" required {...errorProps('team')}>
            <option value="" disabled selected>Choisir une équipe</option>
            {#each teams as team (team)}
                <option value={team}>{team}</option>
            {/each}
        </select>
        {@render error('team')}

        <div class={stepControls}>
            {@render back()}
            <button class={buttonPrimary} type="submit">Créer mon compte</button>
        </div>
    </fieldset>
</form>