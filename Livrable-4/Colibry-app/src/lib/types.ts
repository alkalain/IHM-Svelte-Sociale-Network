export type UserId = string;
export type PostId = string;
export type CommentId = string;
export type ConversationId = string;
export type MessageId = string;
export type JobPostingId = string;
export type NotificationId = string;

export interface StudentProfile {
    educationLevel: string;
    institution: string;
    fieldOfStudy: string;
    opportunityType: string;
    opportunityPeriod: string;
    interests: string[];
    introduction: string;
}

export interface CompanyProfile {
    companyName: string;
    companyId?: string;
    team?: string;
    invitedEmails?: string[];
}

interface UserBase {
    id: UserId;
    email: string;
    displayName: string;
    createdAt: string;
}

export interface StudentUser extends UserBase {
    role: 'student';
    profile: StudentProfile;
}

export interface CompanyUser extends UserBase {
    role: 'company';
    profile: CompanyProfile;
}

export type User = StudentUser | CompanyUser;

export interface Post {
    id: PostId;
    authorId: UserId;
    content: string;
    createdAt: string;
    likedByUserIds: UserId[];
}

export interface Comment {
    id: CommentId;
    postId: PostId;
    authorId: UserId;
    content: string;
    createdAt: string;
}

export interface Conversation {
    id: ConversationId;
    participantIds: [UserId, UserId];
}

export interface Message {
    id: MessageId;
    conversationId: ConversationId;
    senderId: UserId;
    recipientId: UserId;
    content: string;
    sentAt: string;
    readAt: string | null;
}

export interface JobPosting {
    id: JobPostingId;
    companyId: UserId;
    title: string;
    status: 'draft' | 'published';
}

interface NotificationBase {
    id: NotificationId;
    recipientId: UserId;
    actorId: UserId | null;
    createdAt: string;
    readAt: string | null;
}

export type Notification =
    | (NotificationBase & {
            type: 'post_liked';
            target: { kind: 'post'; postId: PostId };
      })
    | (NotificationBase & {
            type: 'comment_added';
            target: {
                kind: 'comment';
                postId: PostId;
                commentId: CommentId;
            };
      })
    | (NotificationBase & {
            type: 'job_application_received';
            target: { kind: 'job-post-edit'; jobPostingId: JobPostingId };
      })
    | (NotificationBase & {
            type: 'message_received';
            target: { kind: 'conversation'; conversationId: ConversationId };
      });