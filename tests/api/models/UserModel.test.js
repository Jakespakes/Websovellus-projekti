import { beforeEach, describe, expect, it, vi } from 'vitest'

// Vitest hoists vi.mock() before imports, so hoisted() makes the query mock
// available to the mock factory before the test module is evaluated.
const { query } = vi.hoisted(() => ({
  query: vi.fn()
}))

// Replace the real PostgreSQL pool so this unit test never connects to a database.
vi.mock('../../../api/models/db.js', () => ({
  pool: { query }
}))

// Import the model after declaring the database mock.
import { findUserByEmail } from '../../../api/models/userModel.js'

describe('findUserByEmail', () => {
    beforeEach(() => {
    // Keep call history and configured responses isolated between tests.
    query.mockReset()
    })

    it('returns the user', async () => {
        const result = {rows: [{id: 1, email: 'test@test.fi'}]};
        // Simulate the shape returned by pg's pool.query().
        query.mockResolvedValue(result);
        
        const user = await findUserByEmail('test@test.fi');
        expect(query).toHaveBeenCalled();
        expect(user).toEqual(result.rows[0]);
    });
});