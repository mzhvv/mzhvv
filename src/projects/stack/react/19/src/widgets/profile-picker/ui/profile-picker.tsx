import { Avatar, AvatarFallback } from '@workspace/shadcn-ui-radix/components/avatar';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import { Label } from '@workspace/shadcn-ui-radix/components/label';
import { RadioGroup, RadioGroupItem } from '@workspace/shadcn-ui-radix/components/radio-group';
import { cn } from '@workspace/shadcn-ui-radix/lib/utils';
import { demoAccounts } from '@shared/lib/demo-accounts';

interface ProfilePickerProps {
  value: string;
  onChange: (username: string) => void;
}

export function ProfilePicker({ value, onChange }: ProfilePickerProps) {
  return (
    <RadioGroup
      value={value}
      onValueChange={onChange}
      aria-label="Выберите профиль"
      className="grid grid-cols-2 gap-3"
    >
      {demoAccounts.map((account) => {
        const Icon = account.icon;
        const inputId = `profile-${account.username}`;

        return (
          <div key={account.username} className="relative">
            <RadioGroupItem id={inputId} value={account.username} className="peer sr-only" />
            <Label
              htmlFor={inputId}
              onClick={() => onChange(account.username)}
              className={cn(
                'flex cursor-pointer flex-col gap-3 rounded-xl border border-border bg-card p-3 leading-tight font-normal transition-colors',
                'hover:bg-muted/50',
                'peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5',
                'peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50',
              )}
            >
              <span className="flex w-full items-start justify-between gap-2">
                <Avatar className="size-9">
                  <AvatarFallback className="[&_svg]:size-4">
                    <Icon />
                  </AvatarFallback>
                </Avatar>
                <Badge variant={account.role === 'ADMIN' ? 'default' : 'secondary'}>
                  {account.role}
                </Badge>
              </span>
              <span className="flex w-full min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-medium">{account.label}</span>
                <span className="truncate text-xs text-muted-foreground">@{account.username}</span>
              </span>
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}
