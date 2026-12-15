require "rails_helper"

RSpec.describe "/api/topics/:topic_id/notes", type: :request do
  include SignedInRequests

  let(:topic) { signed_in_user.topics.create!(title: "React hooks") }
  let(:stranger) { User.create!(email: "other@example.com", password: "secret123") }
  let(:strangers_topic) { stranger.topics.create!(title: "Secret") }
  let(:strangers_note) { strangers_topic.notes.create!(question: "Q", answer: "A") }

  describe "GET" do
    it "lists a topic's notes only" do
      other = signed_in_user.topics.create!(title: "Other")
      topic.notes.create!(question: "Q1", answer: "A1")
      other.notes.create!(question: "Q2", answer: "A2")

      get "/api/topics/#{topic.id}/notes"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body.map { |n| n["question"] }).to eq([ "Q1" ])
    end

    it "filters by q on question or answer, case-insensitively" do
      topic.notes.create!(question: "What is useMemo?", answer: "Caches")
      topic.notes.create!(question: "Why keys?", answer: "Identity, like usememo no")
      topic.notes.create!(question: "Refs?", answer: "Mutable box")

      get "/api/topics/#{topic.id}/notes", params: { q: "USEMEMO" }

      expect(response.parsed_body.map { |n| n["question"] }).to eq([ "What is useMemo?", "Why keys?" ])
    end

    it "does not search another user's notes" do
      strangers_note

      get "/api/topics/#{strangers_topic.id}/notes", params: { q: "Q" }

      expect(response).to have_http_status(:not_found)
    end

    it "returns 404 for an unknown topic" do
      get "/api/topics/0/notes"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST" do
    it "creates a note" do
      post "/api/topics/#{topic.id}/notes",
           params: { note: { question: "What is useEffect?", answer: "A side-effect hook" } }, as: :json

      expect(response).to have_http_status(:created)
      expect(response.parsed_body).to include(
        "id" => be_a(Integer), "question" => "What is useEffect?", "answer" => "A side-effect hook"
      )
    end

    it "rejects blank question and answer with 422 and an errors object" do
      post "/api/topics/#{topic.id}/notes", params: { note: { question: "", answer: "" } }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to eq(
        "question" => [ "can't be blank" ], "answer" => [ "can't be blank" ]
      )
    end

    it "returns 404 for an unknown topic" do
      post "/api/topics/0/notes", params: { note: { question: "Q", answer: "A" } }, as: :json

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "PATCH /:id" do
    it "updates a note" do
      note = topic.notes.create!(question: "Q", answer: "A")

      patch "/api/topics/#{topic.id}/notes/#{note.id}", params: { note: { answer: "B" } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include("id" => note.id, "question" => "Q", "answer" => "B")
    end

    it "rejects a blank answer with 422" do
      note = topic.notes.create!(question: "Q", answer: "A")

      patch "/api/topics/#{topic.id}/notes/#{note.id}", params: { note: { answer: "" } }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to eq("answer" => [ "can't be blank" ])
    end

    it "returns 404 for an unknown note" do
      patch "/api/topics/#{topic.id}/notes/0", params: { note: { answer: "B" } }, as: :json

      expect(response).to have_http_status(:not_found)
    end

    it "returns 404 for a note under another topic" do
      note = signed_in_user.topics.create!(title: "Other").notes.create!(question: "Q", answer: "A")

      patch "/api/topics/#{topic.id}/notes/#{note.id}", params: { note: { answer: "B" } }, as: :json

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "DELETE /:id" do
    it "deletes a note" do
      note = topic.notes.create!(question: "Q", answer: "A")

      delete "/api/topics/#{topic.id}/notes/#{note.id}"

      expect(response).to have_http_status(:no_content)
      get "/api/topics/#{topic.id}/notes"
      expect(response.parsed_body).to eq([])
    end

    it "returns 404 for a note under another topic" do
      note = signed_in_user.topics.create!(title: "Other").notes.create!(question: "Q", answer: "A")

      delete "/api/topics/#{topic.id}/notes/#{note.id}"

      expect(response).to have_http_status(:not_found)
    end

    it "returns 404 for an unknown note" do
      delete "/api/topics/#{topic.id}/notes/0"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "another user's topic" do
    it "404s on list" do
      get "/api/topics/#{strangers_topic.id}/notes"
      expect(response).to have_http_status(:not_found)
    end

    it "404s on create and creates nothing" do
      post "/api/topics/#{strangers_topic.id}/notes", params: { note: { question: "Q", answer: "A" } }, as: :json
      expect(response).to have_http_status(:not_found)
      expect(Note.count).to eq(0)
    end

    it "404s on update and leaves the note" do
      patch "/api/topics/#{strangers_topic.id}/notes/#{strangers_note.id}", params: { note: { answer: "B" } }, as: :json
      expect(response).to have_http_status(:not_found)
      expect(strangers_note.reload.answer).to eq("A")
    end

    it "404s on delete and keeps the note" do
      delete "/api/topics/#{strangers_topic.id}/notes/#{strangers_note.id}"
      expect(response).to have_http_status(:not_found)
      expect(Note.count).to eq(1)
    end
  end

  describe "another user's note id under my own topic" do
    it "404s on update and leaves the note" do
      patch "/api/topics/#{topic.id}/notes/#{strangers_note.id}", params: { note: { answer: "B" } }, as: :json
      expect(response).to have_http_status(:not_found)
      expect(strangers_note.reload.answer).to eq("A")
    end

    it "404s on delete and keeps the note" do
      delete "/api/topics/#{topic.id}/notes/#{strangers_note.id}"
      expect(response).to have_http_status(:not_found)
      expect(Note.exists?(strangers_note.id)).to be(true)
    end
  end

  describe "deleting a topic" do
    it "deletes its notes" do
      topic.notes.create!(question: "Q", answer: "A")

      delete "/api/topics/#{topic.id}"

      expect(Note.count).to eq(0)
    end
  end
end
