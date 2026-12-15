class Topic < ApplicationRecord
  belongs_to :user
  has_many :notes, dependent: :destroy

  # Topics whose title, or any of whose Notes, contain q; blank q matches all.
  scope :search, ->(q) {
    next all if q.blank?

    pattern = "%#{sanitize_sql_like(q.strip)}%"
    where("topics.title ILIKE :p", p: pattern)
      .or(where(id: Note.search(q).select(:topic_id)))
  }

  validates :title, presence: true
end
