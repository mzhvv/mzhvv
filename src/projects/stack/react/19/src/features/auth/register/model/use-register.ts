import { useNavigate } from 'react-router';
import { credentialsReceived, useRegisterMutation } from '@entities/session';
import { useAppDispatch } from '@shared/lib/redux';
import type { RegisterFormValues } from './schema';

export function useRegister() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [registerAccount, state] = useRegisterMutation();

  const submit = async (values: RegisterFormValues) => {
    const result = await registerAccount(values).unwrap();
    dispatch(credentialsReceived(result));
    navigate('/', { replace: true });
  };

  return { submit, ...state };
}
