export interface Session {
	id: string;
	code: string;
	host_name: string;
	host_token: string;
	time_limit: number;
	status: 'pending' | 'live' | 'ended';
	created_at: number;
	published_at?: number | null;
}

export interface Question {
	id: string;
	session_id: string;
	text: string;
	order_index: number;
	options?: Option[];
}

export interface Option {
	id: string;
	question_id: string;
	text: string;
	votes?: number;
	voters?: Voter[];
}

export interface Participant {
	id: string;
	session_id: string;
	device_token: string;
	username: string;
	joined_at: number;
}

export interface Vote {
	id: string;
	participant_id: string;
	option_id: string;
	question_id: string;
	voted_at: number;
}

export interface Voter {
	id: string;
	username: string;
	voted_at: number;
}

export interface QuestionWithResults extends Question {
	options: OptionWithVotes[];
	total_votes: number;
}

export interface OptionWithVotes extends Option {
	votes: number;
	voters: Voter[];
	percentage: number;
}

export interface SessionResults {
	session: Session;
	questions: QuestionWithResults[];
	participant_count: number;
}

export interface CreateSessionRequest {
	host_name: string;
	time_limit: number;
}

export interface CreateSessionResponse {
	session: Session;
	code: string;
}

export interface JoinSessionRequest {
	code: string;
	username: string;
	device_token: string;
}

export interface JoinSessionResponse {
	participant: Participant;
	session: Session;
}

export interface AddQuestionRequest {
	session_id: string;
	text: string;
	options: string[];
}

export interface SubmitVoteRequest {
	participant_id: string;
	question_id: string;
	option_id: string;
}

export interface ApiResponse<T> {
	success: boolean;
	data?: T;
	error?: string;
}
