class CustomBlockerService {
  constructor() {
    this.blockers = [];
    this.pendingRequest = null;
    this.state = "idle";
  }

  addBlocker(blocker) {
    this.blockers.push(blocker);
  }

  removeBlocker(blocker) {
    this.blockers = this.blockers.filter(b => b !== blocker);
  }

  requestAction(actionFn) {
    return new Promise((resolve, reject) => {
      if (this.blockers.some(blocker => blocker())) {
        this.pendingRequest = { actionFn, resolve, reject };
        this.state = "blocked";
      } else {
        try {
          actionFn();
          resolve();
        } catch (error) {
          reject(error);
        }
      }
    });
  }

  proceed() {
    if (this.pendingRequest) {
      try {
        this.pendingRequest.actionFn();
        this.pendingRequest.resolve();
      } catch (error) {
        this.pendingRequest.reject(error);
      }
      this.reset();
    }
  }

  reset() {
    this.pendingRequest = null;
    this.state = "idle";
  }
}

export const customBlocker = new CustomBlockerService();