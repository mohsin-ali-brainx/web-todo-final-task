import { put, takeEvery, takeLatest } from 'redux-saga/effects';
import type { PayloadAction } from '@reduxjs/toolkit';
import { collaborationApi } from '../../api/collaborationEndpoints';
import { callEndpoint, getEndpointError } from '../../api/sagaUtils';
import type {
  AcceptCollaborationPayload,
  Collaborator,
  InviteCollaboratorPayload,
  PendingInvite,
} from '../../types/collaboration.types';
import { extractErrorMessage } from '../../utils/errorHandler';
import { collaborationActions } from '../slices/collaborationSlice';

function* fetchCollaboratorsWorker(
  action: PayloadAction<string>,
): Generator {
  yield put(collaborationActions.setFetchCollaboratorsLoading(true));
  const result = yield* callEndpoint(
    collaborationApi.endpoints.getCollaborators,
    action.payload,
  );
  if (result.data) {
    yield put(
      collaborationActions.setCollaborators(result.data as Collaborator[]),
    );
  } else {
    yield put(
      collaborationActions.setFetchCollaboratorsError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* fetchPendingInvitesWorker(): Generator {
  yield put(collaborationActions.setFetchPendingLoading(true));
  const result = yield* callEndpoint(
    collaborationApi.endpoints.getPendingInvites,
    undefined,
  );
  if (result.data) {
    yield put(
      collaborationActions.setPendingInvites(result.data as PendingInvite[]),
    );
  } else {
    yield put(
      collaborationActions.setFetchPendingError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* inviteCollaboratorWorker(
  action: PayloadAction<{
    todoId: string;
    payload: InviteCollaboratorPayload;
  }>,
): Generator {
  yield put(collaborationActions.setInviteLoading(true));
  const result = yield* callEndpoint(
    collaborationApi.endpoints.inviteCollaborator,
    action.payload,
  );
  if (result.data) {
    yield put(
      collaborationActions.addCollaborator(result.data as Collaborator),
    );
  } else {
    yield put(
      collaborationActions.setInviteError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* acceptInviteWorker(
  action: PayloadAction<{
    todoId: string;
    payload: AcceptCollaborationPayload;
  }>,
): Generator {
  yield put(collaborationActions.setAcceptLoading(true));
  const result = yield* callEndpoint(
    collaborationApi.endpoints.acceptCollaboration,
    action.payload,
  );
  if (result.data) {
    yield put(
      collaborationActions.removePendingInvite(action.payload.todoId),
    );
  } else {
    yield put(
      collaborationActions.setAcceptError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* removeCollaboratorWorker(
  action: PayloadAction<{ todoId: string; userId: string }>,
): Generator {
  yield put(collaborationActions.setRemoveLoading(true));
  const result = yield* callEndpoint(
    collaborationApi.endpoints.removeCollaborator,
    action.payload,
  );
  if (result.data) {
    yield put(
      collaborationActions.removeCollaboratorFromList({
        userId: action.payload.userId,
      }),
    );
  } else {
    yield put(
      collaborationActions.setRemoveError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* declineInviteWorker(action: PayloadAction<string>): Generator {
  yield put(collaborationActions.setDeclineLoading(true));
  const result = yield* callEndpoint(
    collaborationApi.endpoints.declineCollaboration,
    action.payload,
  );
  if (result.data) {
    yield put(collaborationActions.removePendingInvite(action.payload));
  } else {
    yield put(
      collaborationActions.setDeclineError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

export function* collaborationSagas(): Generator {
  yield takeLatest(
    collaborationActions.fetchCollaboratorsRequest.type,
    fetchCollaboratorsWorker,
  );
  yield takeLatest(
    collaborationActions.fetchPendingInvitesRequest.type,
    fetchPendingInvitesWorker,
  );
  yield takeEvery(
    collaborationActions.inviteCollaboratorRequest.type,
    inviteCollaboratorWorker,
  );
  yield takeEvery(
    collaborationActions.acceptInviteRequest.type,
    acceptInviteWorker,
  );
  yield takeEvery(
    collaborationActions.removeCollaboratorRequest.type,
    removeCollaboratorWorker,
  );
  yield takeEvery(
    collaborationActions.declineInviteRequest.type,
    declineInviteWorker,
  );
}
