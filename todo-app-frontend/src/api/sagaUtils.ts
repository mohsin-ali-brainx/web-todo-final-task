import { call } from 'redux-saga/effects';

export function* callEndpoint<TArg>(
  endpoint: { initiate: (arg: TArg) => unknown },
  arg: TArg,
): Generator {
  const { store } = (yield import('../store')) as typeof import('../store');
  const dispatched = store.dispatch(
    endpoint.initiate(arg) as Parameters<typeof store.dispatch>[0],
  ) as unknown as { unwrap: () => Promise<unknown> };

  try {
    const data = yield call([dispatched, 'unwrap']);
    return { data };
  } catch (error) {
    return { error };
  }
}

export function getEndpointError(
  result: { data?: unknown; error?: unknown },
): unknown {
  return result.error;
}
