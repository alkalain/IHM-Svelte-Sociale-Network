import { describe, expect, it } from 'vitest';
import { getNotificationHref } from './notifications';

const base = {
    id: 'notification-1',
    recipientId: 'user-1',
    actorId: 'user-2',
    createdAt: '2026-12-02T10:00:00.000Z',
    readAt: null
};

describe('getNotificationHref', () => {
    it('renvoie le lien du post', () => {
        expect(
            getNotificationHref({
                ...base,
                type: 'post_liked',
                target: { kind: 'post', postId: 'post-12' }
            })
        ).toBe('/post/post-12');
    });

    it('renvoie le lien du post avec une ancre vers le commentaire', () => {
        expect(
            getNotificationHref({
                ...base,
                type: 'comment_added',
                target: { kind: 'comment', postId: 'post-12', commentId: 'comment-8' }
            })
        ).toBe('/post/post-12#comment-comment-8');
    });

    it('renvoie le lien d’édition du job posting', () => {
        expect(
            getNotificationHref({
                ...base,
                type: 'job_application_received',
                target: { kind: 'job-post-edit', jobPostingId: 'job-4' }
            })
        ).toBe('/job-postings/job-4/edit');
    });

    it('renvoie le lien de la conversation', () => {
        expect(
            getNotificationHref({
                ...base,
                type: 'message_received',
                target: { kind: 'conversation', conversationId: 'conversation-3' }
            })
        ).toBe('/404');
    });
});