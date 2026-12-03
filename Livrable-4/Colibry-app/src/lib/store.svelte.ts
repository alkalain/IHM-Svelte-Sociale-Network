import type {
    Comment,
    CompanyProfile,
    Conversation,
    Message,
    Notification,
    Post,
    StudentProfile,
    User,
    UserId
} from './types';

export type Result<T> =
    | { ok: true; value: T }
    | { ok: false; error: string };

type RegisterInput =
    | {
            email: string;
            password: string;
            displayName: string;
            role: 'student';
            profile: StudentProfile;
      }
    | {
            email: string;
            password: string;
            displayName: string;
            role: 'company';
            profile: CompanyProfile;
      };

type ProfileInput =
    | { role: 'student'; profile: StudentProfile }
    | { role: 'company'; profile: CompanyProfile };

interface AppState {
    users: User[];
    posts: Post[];
    comments: Comment[];
    conversations: Conversation[];
    messages: Message[];
    notifications: Notification[];
    currentUserId: UserId | null;
}

const seedUsers: User[] = [
    {
        id: 'student-1',
        email: 'lea@example.com',
        displayName: 'Léa Martin',
        role: 'student',
        createdAt: '2026-01-10T09:00:00.000Z',
        profile: {
            educationLevel: 'Master 2',
            institution: 'Université Grenoble Alpes',
            fieldOfStudy: 'Informatique',
            opportunityType: 'Stage',
            opportunityPeriod: 'Printemps 2027',
            interests: ['Développement web', 'UX'],
            introduction: 'Étudiante intéressée par le développement web.'
        }
    },
    {
        id: 'company-1',
        email: 'contact@example.com',
        displayName: 'Alpine Tech',
        role: 'company',
        createdAt: '2026-01-11T09:00:00.000Z',
        profile: { companyName: 'Alpine Tech' }
    }
];

// Comptes de démonstration uniquement. Ne pas utiliser pour une vraie authentification.
const demoPasswords = new Map<string, string>([
    ['lea@example.com', 'demo1234'],
    ['contact@example.com', 'demo1234']
]);

export const appState = $state<AppState>({
    users: seedUsers,
    posts: [
        {
            id: 'post-1',
            authorId: 'company-1',
            content: 'Nous préparons de nouveaux projets pour 2027.',
            createdAt: '2026-01-12T10:00:00.000Z',
            likedByUserIds: []
        }
    ],
    comments: [],
    conversations: [],
    messages: [],
    notifications: [],
    currentUserId: null
});

export function getCurrentUser(): User | undefined {
    return appState.users.find((user) => user.id === appState.currentUserId);
}

function makeId(): string {
    return crypto.randomUUID();
}

function validateProfile(input: RegisterInput): string | null {
    if (input.role === 'student') {
        const fields = [
            input.profile.educationLevel,
            input.profile.institution,
            input.profile.fieldOfStudy,
            input.profile.opportunityType,
            input.profile.opportunityPeriod,
            input.profile.introduction
        ];

        if (fields.some((field) => !field.trim())) {
            return 'Complétez les informations obligatoires du profil étudiant.';
        }
    } else if (!input.profile.companyName.trim()) {
        return 'Le nom de l’entreprise est obligatoire.';
    }

    return null;
}

export function register(input: RegisterInput): Result<User> {
    const email = input.email.trim().toLowerCase();
    const displayName = input.displayName.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Saisissez une adresse e-mail valide.' };
    }

    if (input.password.length < 8) {
        return { ok: false, error: 'Le mot de passe doit contenir au moins 8 caractères.' };
    }

    if (!displayName) {
        return { ok: false, error: 'Le nom est obligatoire.' };
    }

    if (appState.users.some((user) => user.email.toLowerCase() === email)) {
        return { ok: false, error: 'Cette adresse e-mail est déjà utilisée.' };
    }

    const profileError = validateProfile(input);
    if (profileError) {
        return { ok: false, error: profileError };
    }

    const common = {
        id: makeId(),
        email,
        displayName,
        createdAt: new Date().toISOString()
    };

    const user: User =
        input.role === 'student'
            ? { ...common, role: 'student', profile: input.profile }
            : { ...common, role: 'company', profile: input.profile };

    appState.users.unshift(user);
    demoPasswords.set(email, input.password);
    appState.currentUserId = user.id;

    return { ok: true, value: user };
}

export function login(emailInput: string, password: string): Result<User> {
    const email = emailInput.trim().toLowerCase();
    const user = appState.users.find((candidate) => candidate.email.toLowerCase() === email);

    if (!user || demoPasswords.get(email) !== password) {
        return { ok: false, error: 'Adresse e-mail ou mot de passe incorrect.' };
    }

    appState.currentUserId = user.id;
    return { ok: true, value: user };
}

export function logout(): Result<null> {
    appState.currentUserId = null;
    return { ok: true, value: null };
}

export function createProfile(input: ProfileInput): Result<User> {
    const user = getCurrentUser();

    if (!user) {
        return { ok: false, error: 'Connectez-vous pour modifier votre profil.' };
    }

    if (user.role !== input.role) {
        return { ok: false, error: 'Le type de profil ne correspond pas à votre compte.' };
    }

    if (input.role === 'student') {
        const fields = [
            input.profile.educationLevel,
            input.profile.institution,
            input.profile.fieldOfStudy,
            input.profile.opportunityType,
            input.profile.opportunityPeriod,
            input.profile.introduction
        ];

        if (fields.some((field) => !field.trim())) {
            return { ok: false, error: 'Complétez les informations obligatoires du profil.' };
        }
    } else if (!input.profile.companyName.trim()) {
        return { ok: false, error: 'Le nom de l’entreprise est obligatoire.' };
    }

    const updatedUser: User =
        input.role === 'student' && user.role === 'student'
            ? { ...user, profile: input.profile }
            : input.role === 'company' && user.role === 'company'
                ? { ...user, profile: input.profile }
                : user;

    const index = appState.users.findIndex((candidate) => candidate.id === user.id);
    appState.users[index] = updatedUser;

    return { ok: true, value: updatedUser };
}

export function addPost(text: string): Result<Post> {
    const user = getCurrentUser();

    if (!user) {
        return { ok: false, error: 'Connectez-vous pour publier.' };
    }

    const content = text.trim();
    if (!content) {
        return { ok: false, error: 'Le contenu du post ne peut pas être vide.' };
    }

    const post: Post = {
        id: makeId(),
        authorId: user.id,
        content,
        createdAt: new Date().toISOString(),
        likedByUserIds: []
    };

    appState.posts.unshift(post);
    return { ok: true, value: post };
}

export function addComment(postId: string, text: string): Result<Comment> {
    const user = getCurrentUser();

    if (!user) {
        return { ok: false, error: 'Connectez-vous pour commenter.' };
    }

    const post = appState.posts.find((item) => item.id === postId);
    if (!post) {
        return { ok: false, error: 'Cette publication est introuvable.' };
    }

    const content = text.trim();
    if (!content) {
        return { ok: false, error: 'Le commentaire ne peut pas être vide.' };
    }

    const comment: Comment = {
        id: makeId(),
        postId,
        authorId: user.id,
        content,
        createdAt: new Date().toISOString()
    };

    appState.comments.unshift(comment);

    if (post.authorId !== user.id) {
        appState.notifications.unshift({
            id: makeId(),
            recipientId: post.authorId,
            actorId: user.id,
            type: 'comment_added',
            target: { kind: 'comment', postId, commentId: comment.id },
            createdAt: new Date().toISOString(),
            readAt: null
        });
    }

    return { ok: true, value: comment };
}

export function toggleLike(
    postId: string
): Result<{ post: Post; liked: boolean }> {
    const user = getCurrentUser();

    if (!user) {
        return { ok: false, error: 'Connectez-vous pour aimer un post.' };
    }

    const post = appState.posts.find((item) => item.id === postId);
    if (!post) {
        return { ok: false, error: 'Cette publication est introuvable.' };
    }

    const alreadyLiked = post.likedByUserIds.includes(user.id);

    if (alreadyLiked) {
        post.likedByUserIds = post.likedByUserIds.filter((id) => id !== user.id);
        return { ok: true, value: { post, liked: false } };
    }

    post.likedByUserIds.push(user.id);

    if (post.authorId !== user.id) {
        appState.notifications.unshift({
            id: makeId(),
            recipientId: post.authorId,
            actorId: user.id,
            type: 'post_liked',
            target: { kind: 'post', postId },
            createdAt: new Date().toISOString(),
            readAt: null
        });
    }

    return { ok: true, value: { post, liked: true } };
}

export function sendMessage(
    recipientId: UserId,
    text: string
): Result<Message> {
    const sender = getCurrentUser();

    if (!sender) {
        return { ok: false, error: 'Connectez-vous pour envoyer un message.' };
    }

    const recipient = appState.users.find((user) => user.id === recipientId);
    if (!recipient) {
        return { ok: false, error: 'Destinataire introuvable.' };
    }

    if (recipient.id === sender.id) {
        return { ok: false, error: 'Vous ne pouvez pas vous envoyer un message.' };
    }

    const content = text.trim();
    if (!content) {
        return { ok: false, error: 'Le message ne peut pas être vide.' };
    }

    let conversation = appState.conversations.find(
        (item) =>
            item.participantIds.includes(sender.id) &&
            item.participantIds.includes(recipient.id)
    );

    if (!conversation) {
        conversation = {
            id: makeId(),
            participantIds: [sender.id, recipient.id]
        };
        appState.conversations.unshift(conversation);
    }

    const message: Message = {
        id: makeId(),
        conversationId: conversation.id,
        senderId: sender.id,
        recipientId: recipient.id,
        content,
        sentAt: new Date().toISOString(),
        readAt: null
    };

    appState.messages.push(message);

    appState.notifications.unshift({
        id: makeId(),
        recipientId: recipient.id,
        actorId: sender.id,
        type: 'message_received',
        target: { kind: 'conversation', conversationId: conversation.id },
        createdAt: new Date().toISOString(),
        readAt: null
    });

    return { ok: true, value: message };
}

export function markNotificationRead(notificationId: string): Result<Notification> {
    const user = getCurrentUser();

    if (!user) {
        return { ok: false, error: 'Connectez-vous pour consulter vos notifications.' };
    }

    const notification = appState.notifications.find(
        (item) => item.id === notificationId
    );

    if (!notification) {
        return { ok: false, error: 'Cette notification est introuvable.' };
    }

    if (notification.recipientId !== user.id) {
        return { ok: false, error: 'Cette notification ne vous est pas destinée.' };
    }

    notification.readAt ??= new Date().toISOString();
    return { ok: true, value: notification };
}

type AuthIdentity = {
    id: string;
    email: string;
    name: string;
    role: string | null | undefined;
    profile: string | null | undefined;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isStudentProfile(value: unknown): value is StudentProfile {
    if (!isRecord(value)) return false;

    return (
        typeof value.educationLevel === 'string' &&
        typeof value.institution === 'string' &&
        typeof value.fieldOfStudy === 'string' &&
        typeof value.opportunityType === 'string' &&
        typeof value.opportunityPeriod === 'string' &&
        typeof value.introduction === 'string' &&
        Array.isArray(value.interests) &&
        value.interests.every((item) => typeof item === 'string')
    );
}

function isCompanyProfile(value: unknown): value is CompanyProfile {
    return isRecord(value) && typeof value.companyName === 'string';
}

export function syncAuthenticatedUser(
    identity: AuthIdentity | null
): Result<User | null> {
    if (!identity) {
        appState.currentUserId = null;
        return { ok: true, value: null };
    }

    let profile: unknown;

    try {
        profile = JSON.parse(identity.profile ?? '');
    } catch {
        appState.currentUserId = null;
        return { ok: false, error: 'Le profil du compte est absent ou invalide.' };
    }

    const existingUser = appState.users.find((user) => user.id === identity.id);
    const common = {
        id: identity.id,
        email: identity.email,
        displayName: identity.name,
        createdAt: existingUser?.createdAt ?? new Date().toISOString()
    };

    let user: User;

    if (identity.role === 'student' && isStudentProfile(profile)) {
        user = { ...common, role: 'student', profile };
    } else if (identity.role === 'company' && isCompanyProfile(profile)) {
        user = { ...common, role: 'company', profile };
    } else {
        appState.currentUserId = null;
        return { ok: false, error: 'Le rôle ou le profil du compte est invalide.' };
    }

    const index = appState.users.findIndex((item) => item.id === user.id);

    if (index === -1) {
        appState.users.unshift(user);
    } else {
        appState.users[index] = user;
    }

    appState.currentUserId = user.id;
    return { ok: true, value: user };
}