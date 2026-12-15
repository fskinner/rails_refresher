class Note < ApplicationRecord
  belongs_to :topic

  validates :question, :answer, presence: true
end
