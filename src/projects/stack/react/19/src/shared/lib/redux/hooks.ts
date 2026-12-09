import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@app/store';

/** Typed Redux hooks. Type-only import keeps the runtime graph feature-safe. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
