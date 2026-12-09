import { useNavigate } from 'react-router';
import { useAppDispatch } from '@shared/lib/redux';
import { credentialsReceived, useLoginMutation } from '@entities/session';
import type { LoginFormValues } from './schema';

interface UseQuickLoginOptions {
  redirectTo?: string;
  onSuccess?: () => void;
}

export function useQuickLogin({
  redirectTo = '/dashboard',
  onSuccess,
}: UseQuickLoginOptions = {}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [login, state] = useLoginMutation();

  const submit = async (values: LoginFormValues) => {
    const result = await login(values).unwrap();
    dispatch(credentialsReceived(result));
    onSuccess?.();
    navigate(redirectTo, { replace: true });
  };

  return { submit, ...state };
}
