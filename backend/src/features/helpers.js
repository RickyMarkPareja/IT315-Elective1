// Login is not implemented yet, so every action is recorded as this demo user (created by setup.sql).
export const DEMO_USER = { id: '33333333-3333-3333-3333-333333333333', name: 'Maya Santos' };

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    Object.assign(this, { status, code });
  }
}

// Runs a route and replies in the API contract format: { data, meta } or { error }.
export const handle = (action, successStatus = 200) => async (req, res) => {
  try {
    res.status(successStatus).json({ data: await action(req), meta: {} });
  } catch (error) {
    let { status, code, message } = error;
    if (error.code === '22P02' || error.code?.startsWith?.('22')) [status, code, message] = [400, 'INVALID_INPUT', 'An ID, date or option has an invalid value.'];
    if (!status) {
      console.error(error.message);
      [status, code, message] = [503, 'DATABASE_UNAVAILABLE', 'The database request failed. Check the backend terminal.'];
    }
    res.status(status).json({ error: { code, message } });
  }
};



/* Same before, dont mind diszsz

// Login is not implemented yet, so every action is recorded as this demo user (created by setup.sql).
export const DEMO_USER = { id: '33333333-3333-3333-3333-333333333333', name: 'Maya Santos' };


export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    Object.assign(this, { status, code });
  }
}


// Runs a route and replies in the API contract format: { data, meta } or { error }.
export const handle = (action, successStatus = 200) => async (req, res) => {
  try {
    res.status(successStatus).json({ data: await action(req), meta: {} });
  } catch (error) {
    let { status, code, message } = error;
    if (error.code === '22P02' || error.code?.startsWith?.('22')) [status, code, message] = [400, 'INVALID_INPUT', 'An ID, date or option has an invalid value.'];
    if (!status) {
      console.error(error.message);
      [status, code, message] = [503, 'DATABASE_UNAVAILABLE', 'The database request failed. Check the backend terminal.'];
    }
    res.status(status).json({ error: { code, message } });
  }
};

*/