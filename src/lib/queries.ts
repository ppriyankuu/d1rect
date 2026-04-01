/// <reference types="@cloudflare/workers-types" />

import { Session, Question, Option, Participant, Vote, Voter, QuestionWithResults, OptionWithVotes } from '@/types';

export async function createSession(
	db: D1Database,
	host_name: string,
	time_limit: number,
	host_token: string,
	code: string
): Promise<Session> {
	const id = crypto.randomUUID();
	const created_at = Math.floor(Date.now() / 1000);

	await db
		.prepare(
			`INSERT INTO sessions (id, code, host_name, host_token, time_limit, status, created_at)
			 VALUES (?, ?, ?, ?, ?, 'pending', ?)`
		)
		.bind(id, code, host_name, host_token, time_limit, created_at)
		.run();

	return {
		id,
		code,
		host_name,
		host_token,
		time_limit,
		status: 'pending',
		created_at,
	};
}

export async function getSessionByCode(db: D1Database, code: string): Promise<Session | null> {
	const result = await db
		.prepare('SELECT * FROM sessions WHERE code = ?')
		.bind(code)
		.first<Session>();
	return result || null;
}

export async function getSessionById(db: D1Database, id: string): Promise<Session | null> {
	const result = await db
		.prepare('SELECT * FROM sessions WHERE id = ?')
		.bind(id)
		.first<Session>();
	return result || null;
}

export async function updateSessionStatus(
	db: D1Database,
	session_id: string,
	status: 'pending' | 'live' | 'ended'
): Promise<void> {
	// If setting to 'live', also set published_at
	if (status === 'live') {
		const published_at = Math.floor(Date.now() / 1000);
		await db
			.prepare('UPDATE sessions SET status = ?, published_at = ? WHERE id = ?')
			.bind(status, published_at, session_id)
			.run();
	} else {
		await db
			.prepare('UPDATE sessions SET status = ? WHERE id = ?')
			.bind(status, session_id)
			.run();
	}
}

export async function deleteSession(db: D1Database, session_id: string): Promise<void> {
	// Delete votes first (they reference participants and options)
	await db.prepare('DELETE FROM votes WHERE participant_id IN (SELECT id FROM participants WHERE session_id = ?)').bind(session_id).run();

	// Delete participants
	await db.prepare('DELETE FROM participants WHERE session_id = ?').bind(session_id).run();

	// Delete options (they reference questions)
	await db.prepare('DELETE FROM options WHERE question_id IN (SELECT id FROM questions WHERE session_id = ?)').bind(session_id).run();

	// Delete questions
	await db.prepare('DELETE FROM questions WHERE session_id = ?').bind(session_id).run();

	// Finally delete the session
	await db.prepare('DELETE FROM sessions WHERE id = ?').bind(session_id).run();
}

export async function createQuestion(
	db: D1Database,
	session_id: string,
	text: string,
	order_index: number
): Promise<Question> {
	const id = crypto.randomUUID();

	await db
		.prepare('INSERT INTO questions (id, session_id, text, order_index) VALUES (?, ?, ?, ?)')
		.bind(id, session_id, text, order_index)
		.run();

	return {
		id,
		session_id,
		text,
		order_index,
	};
}

export async function createOption(
	db: D1Database,
	question_id: string,
	text: string
): Promise<Option> {
	const id = crypto.randomUUID();

	await db
		.prepare('INSERT INTO options (id, question_id, text) VALUES (?, ?, ?)')
		.bind(id, question_id, text)
		.run();

	return {
		id,
		question_id,
		text,
	};
}

export async function getQuestionsBySession(db: D1Database, session_id: string): Promise<Question[]> {
	const result = await db
		.prepare('SELECT * FROM questions WHERE session_id = ? ORDER BY order_index')
		.bind(session_id)
		.all<Question>();
	return result.results || [];
}

export async function getOptionsByQuestion(db: D1Database, question_id: string): Promise<Option[]> {
	const result = await db
		.prepare('SELECT * FROM options WHERE question_id = ?')
		.bind(question_id)
		.all<Option>();
	return result.results || [];
}

export async function createParticipant(
	db: D1Database,
	session_id: string,
	device_token: string,
	username: string
): Promise<Participant> {
	const id = crypto.randomUUID();
	const joined_at = Math.floor(Date.now() / 1000);

	// Check if participant with same device token already exists for this session
	const existing = await db
		.prepare('SELECT * FROM participants WHERE session_id = ? AND device_token = ?')
		.bind(session_id, device_token)
		.first<Participant>();

	if (existing) {
		// Update username if changed
		await db
			.prepare('UPDATE participants SET username = ? WHERE id = ?')
			.bind(username, existing.id)
			.run();
		return { ...existing, username };
	}

	await db
		.prepare('INSERT INTO participants (id, session_id, device_token, username, joined_at) VALUES (?, ?, ?, ?, ?)')
		.bind(id, session_id, device_token, username, joined_at)
		.run();

	return {
		id,
		session_id,
		device_token,
		username,
		joined_at,
	};
}

export async function getParticipantById(db: D1Database, id: string): Promise<Participant | null> {
	const result = await db
		.prepare('SELECT * FROM participants WHERE id = ?')
		.bind(id)
		.first<Participant>();
	return result || null;
}

export async function createVote(
	db: D1Database,
	participant_id: string,
	option_id: string,
	question_id: string
): Promise<Vote> {
	const id = crypto.randomUUID();
	const voted_at = Math.floor(Date.now() / 1000);

	// Delete existing vote for this participant and question (allow changing vote)
	await db
		.prepare('DELETE FROM votes WHERE participant_id = ? AND question_id = ?')
		.bind(participant_id, question_id)
		.run();

	await db
		.prepare('INSERT INTO votes (id, participant_id, option_id, question_id, voted_at) VALUES (?, ?, ?, ?, ?)')
		.bind(id, participant_id, option_id, question_id, voted_at)
		.run();

	return {
		id,
		participant_id,
		option_id,
		question_id,
		voted_at,
	};
}

export async function getVoteByParticipantAndQuestion(
	db: D1Database,
	participant_id: string,
	question_id: string
): Promise<Vote | null> {
	const result = await db
		.prepare('SELECT * FROM votes WHERE participant_id = ? AND question_id = ?')
		.bind(participant_id, question_id)
		.first<Vote>();
	return result || null;
}

export async function getQuestionResults(
	db: D1Database,
	question_id: string
): Promise<{ options: OptionWithVotes[]; total_votes: number }> {
	// Get all options for the question
	const options = await getOptionsByQuestion(db, question_id);

	// Get vote counts and voter details for each option
	const optionsWithVotes = await Promise.all(
		options.map(async (option) => {
			// Get vote count
			const voteCount = await db
				.prepare('SELECT COUNT(*) as count FROM votes WHERE option_id = ?')
				.bind(option.id)
				.first<{ count: number }>();

			// Get voters with their details
			const votersResult = await db
				.prepare(
					`SELECT p.id, p.username, v.voted_at 
					 FROM votes v 
					 JOIN participants p ON v.participant_id = p.id 
					 WHERE v.option_id = ? 
					 ORDER BY v.voted_at ASC`
				)
				.bind(option.id)
				.all<Voter>();

			const votes = voteCount?.count || 0;

			return {
				...option,
				votes,
				voters: votersResult.results || [],
				percentage: 0, // Will be calculated later
			};
		})
	);

	// Calculate total votes
	const total_votes = optionsWithVotes.reduce((sum, opt) => sum + opt.votes, 0);

	// Calculate percentages
	const optionsWithPercentages = optionsWithVotes.map((opt) => ({
		...opt,
		percentage: total_votes > 0 ? Math.round((opt.votes / total_votes) * 100) : 0,
	}));

	return {
		options: optionsWithPercentages,
		total_votes,
	};
}

export async function getSessionParticipantCount(db: D1Database, session_id: string): Promise<number> {
	const result = await db
		.prepare('SELECT COUNT(*) as count FROM participants WHERE session_id = ?')
		.bind(session_id)
		.first<{ count: number }>();
	return result?.count || 0;
}

// Lazy cleanup: delete sessions older than 5 hours
export async function cleanupOldSessions(db: D1Database): Promise<number> {
	const fiveHoursAgo = Math.floor(Date.now() / 1000) - (5 * 60 * 60);

	// Get old session IDs first
	const oldSessions = await db
		.prepare('SELECT id FROM sessions WHERE created_at < ?')
		.bind(fiveHoursAgo)
		.all<{ id: string }>();

	if (!oldSessions.results || oldSessions.results.length === 0) {
		return 0;
	}

	let deletedCount = 0;

	// Delete each old session and its related data
	for (const session of oldSessions.results) {
		await deleteSession(db, session.id);
		deletedCount++;
	}

	return deletedCount;
}
