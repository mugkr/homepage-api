/**
 * Groups 라우트
 */
import { Hono } from 'hono';
import { getGroups } from '../controllers/groupsController';

const groups = new Hono();

groups.get('/', getGroups);

export default groups;
