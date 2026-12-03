<label for="register-role">Type de compte</label>
<select id="register-role" name="role" required>
    <option value="student">Étudiant</option>
    <option value="company">Entreprise</option>
</select>

<fieldset>
    <legend>Profil étudiant</legend>
    <label>Nom <input name="lastName" /></label>
    <label>Prénom <input name="firstName" /></label>
    <label>email <input name="email" /></label>
    <label>mots de passe <input name="password" /></label>
    <label>confirmer mots de passe <input name="confirmPassword" /></label>

    <button class="rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700">
		Login
	</button>
	<button
		formaction="?/signUpEmail"
		class="rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
	>
		Register
	</button>
</fieldset>

<fieldset>
    <legend>Profil entreprise</legend>
    <label>Nom de l’entreprise <input name="companyName" /></label>

    <button class="rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700">
		Login
	</button>
	<button
		formaction="?/signUpEmail"
		class="rounded-md bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
	>
		Register
	</button>
</fieldset>