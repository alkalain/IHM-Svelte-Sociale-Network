import type { Notification } from './types';

export function getNotificationHref(notification: Notification): string {
    switch (notification.target.kind) {
        case 'post':
            return `/post/${notification.target.postId}`;

        case 'comment':
            return `/post/${notification.target.postId}#comment-${notification.target.commentId}`;

        case 'job-post-edit':
            return `/job-postings/${notification.target.jobPostingId}/edit`;

    }
    return '/404';
}