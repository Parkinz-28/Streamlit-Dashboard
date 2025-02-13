class BlockableActionsService {

  constructor() {
    this.blockers = {};
    this.pendingAction = null;
  }

  addBlocker(name, callback) {
    this.blockers[name] = callback;
  }

  removeBlocker(name) {
    delete this.blockers[name];
  }

  requestAction(actionFn) {
    if (Object.values(this.blockers).every(blocker => !blocker())) {
      return actionFn();
    }
    this.pendingAction = actionFn;
  }

  completePendingAction() {
    this.pendingAction();
    this.pendingAction = null;
  }

}

const service = new BlockableActionsService();

export const addBlocker = service.addBlocker.bind(service);
export const removeBlocker = service.removeBlocker.bind(service);
export const completePendingAction = service.completePendingAction.bind(service);
export const requestAction = service.requestAction.bind(service);