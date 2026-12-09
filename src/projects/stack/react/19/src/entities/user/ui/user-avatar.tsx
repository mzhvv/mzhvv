import { Avatar, AvatarFallback } from '@workspace/shadcn-ui-radix/components/avatar';
import { getInitials } from '@shared/lib/format';
import type { User } from '../model/types';

interface UserAvatarProps {
  user: Pick<User, 'displayName' | 'username'>;
  className?: string;
}

export function UserAvatar({ user, className }: UserAvatarProps) {
  const name = user.displayName ?? user.username;

  return (
    <Avatar className={className}>
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}
