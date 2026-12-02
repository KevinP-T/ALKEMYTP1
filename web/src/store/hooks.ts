import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store.js';

/** Hook tipado para despachar acciones y thunks de Redux. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** Hook tipado para leer el estado global de Redux. */
export const useAppSelector = useSelector.withTypes<RootState>();
