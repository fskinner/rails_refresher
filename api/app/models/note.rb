class Note < ApplicationRecord
  belongs_to :topic

  # Case-insensitive substring match on question or answer; blank q matches all.
  scope :search, ->(q) {
    next all if q.blank?

    pattern = "%#{sanitize_sql_like(q.strip)}%"
    where("notes.question ILIKE :p OR notes.answer ILIKE :p", p: pattern)
  }

  validates :question, :answer, presence: true
end
