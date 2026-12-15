require "rails_helper"

RSpec.describe "/api/topics", type: :request do
  include SignedInRequests

  describe "GET /api/topics" do
    it "lists topics" do
      post "/api/topics", params: { topic: { title: "React hooks" } }, as: :json

      get "/api/topics"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body.map { |t| t["title"] }).to eq([ "React hooks" ])
    end
  end

  describe "GET /api/topics pagination" do
    before { 25.times { |i| signed_in_user.topics.create!(title: format("T%02d", i + 1)) } }

    def titles = response.parsed_body.map { |t| t["title"] }

    it "defaults to page 1 of 20, reporting the total" do
      get "/api/topics"

      expect(titles).to eq((1..20).map { |i| format("T%02d", i) })
      expect(response.headers["X-Total-Count"]).to eq("25")
    end

    it "returns the requested page and size" do
      get "/api/topics", params: { page: 2, size: 10 }

      expect(titles).to eq((11..20).map { |i| format("T%02d", i) })
      expect(response.headers["X-Total-Count"]).to eq("25")
    end

    it "returns the remainder on the last page and nothing past it" do
      get "/api/topics", params: { page: 3, size: 10 }
      expect(titles.size).to eq(5)

      get "/api/topics", params: { page: 4, size: 10 }
      expect(titles).to eq([])
    end

    it "caps size at 100" do
      105.times { |i| signed_in_user.topics.create!(title: "Extra #{i}") }

      get "/api/topics", params: { size: 500 }

      expect(response.parsed_body.size).to eq(100)
    end

    it "falls back to defaults for invalid page and size" do
      get "/api/topics", params: { page: "0", size: "-3" }
      expect(titles.first).to eq("T01")
      expect(titles.size).to eq(20)

      get "/api/topics", params: { page: "abc", size: "x" }
      expect(titles.size).to eq(20)
    end

    it "returns an empty page for an absurdly large page number" do
      get "/api/topics", params: { page: "99999999999999999999" }

      expect(response).to have_http_status(:ok)
      expect(titles).to eq([])
    end

    it "paginates search results, counting only matches" do
      get "/api/topics", params: { q: "T1", size: 4, page: 2 }

      expect(titles).to eq(%w[T14 T15 T16 T17])
      expect(response.headers["X-Total-Count"]).to eq("10")
      expect(response.parsed_body.first).to include("matched_notes_count" => 0)
    end
  end

  describe "GET /api/topics?q=" do
    let(:stranger) { User.create!(email: "other@example.com", password: "secret123") }

    it "matches topic titles, case-insensitively" do
      signed_in_user.topics.create!(title: "React hooks")
      signed_in_user.topics.create!(title: "ActiveRecord")

      get "/api/topics", params: { q: "react" }

      expect(response.parsed_body.map { |t| t["title"] }).to eq([ "React hooks" ])
    end

    it "matches note questions and answers, listing the topic once" do
      by_question = signed_in_user.topics.create!(title: "A")
      by_answer = signed_in_user.topics.create!(title: "B")
      signed_in_user.topics.create!(title: "C")
      by_question.notes.create!(question: "What is memoization?", answer: "x")
      by_question.notes.create!(question: "Memoize when?", answer: "y")
      by_answer.notes.create!(question: "x", answer: "Caching via MEMOIZATION")

      get "/api/topics", params: { q: "memoiz" }

      expect(response.parsed_body.map { |t| t["title"] }).to eq([ "A", "B" ])
    end

    it "includes the first matching note on topics matched through a note" do
      topic = signed_in_user.topics.create!(title: "Mountain")
      topic.notes.create!(question: "Weight?", answer: "heavy")
      note = topic.notes.create!(question: "Height?", answer: "Super tall")
      topic.notes.create!(question: "Tall?", answer: "yes")
      signed_in_user.topics.create!(title: "Tall trees")

      get "/api/topics", params: { q: "tall" }

      mountain, trees = response.parsed_body
      expect(mountain["matched_notes_count"]).to eq(2)
      expect(trees["matched_notes_count"]).to eq(0)
      expect(mountain["matched_note"]).to eq("id" => note.id, "question" => "Height?", "answer" => "Super tall")
      expect(trees["matched_note"]).to be_nil
    end

    it "omits matched_note without a query" do
      signed_in_user.topics.create!(title: "Mountain")

      get "/api/topics"

      expect(response.parsed_body.first).not_to have_key("matched_note")
      expect(response.parsed_body.first).not_to have_key("matched_notes_count")
    end

    it "treats % and _ literally" do
      signed_in_user.topics.create!(title: "100% sure")
      signed_in_user.topics.create!(title: "plain")

      get "/api/topics", params: { q: "%" }

      expect(response.parsed_body.map { |t| t["title"] }).to eq([ "100% sure" ])
    end

    it "lists everything for a blank query" do
      signed_in_user.topics.create!(title: "React hooks")

      get "/api/topics", params: { q: " " }

      expect(response.parsed_body.size).to eq(1)
    end

    it "never matches another user's topics or notes" do
      stranger.topics.create!(title: "React secrets").notes.create!(question: "react?", answer: "a")

      get "/api/topics", params: { q: "react" }

      expect(response.parsed_body).to eq([])
    end
  end

  describe "GET /api/topics/:id" do
    it "shows a topic" do
      post "/api/topics", params: { topic: { title: "React hooks" } }, as: :json
      id = response.parsed_body["id"]

      get "/api/topics/#{id}"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include("id" => id, "title" => "React hooks")
    end

    it "returns 404 for an unknown id" do
      get "/api/topics/0"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "POST /api/topics" do
    it "creates a topic" do
      post "/api/topics", params: { topic: { title: "ActiveRecord" } }, as: :json

      expect(response).to have_http_status(:created)
      expect(response.parsed_body).to include("title" => "ActiveRecord", "id" => be_a(Integer))
    end

    it "rejects a blank title with 422 and an errors object" do
      post "/api/topics", params: { topic: { title: "" } }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to eq("title" => [ "can't be blank" ])
    end
  end

  describe "PATCH /api/topics/:id" do
    it "renames a topic" do
      topic = signed_in_user.topics.create!(title: "Old")

      patch "/api/topics/#{topic.id}", params: { topic: { title: "New" } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include("id" => topic.id, "title" => "New")
    end

    it "rejects a blank title with 422 and an errors object" do
      topic = signed_in_user.topics.create!(title: "Old")

      patch "/api/topics/#{topic.id}", params: { topic: { title: "" } }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to eq("title" => [ "can't be blank" ])
    end

    it "returns 404 for an unknown id" do
      patch "/api/topics/0", params: { topic: { title: "New" } }, as: :json

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "DELETE /api/topics/:id" do
    it "deletes a topic" do
      topic = signed_in_user.topics.create!(title: "Old")

      delete "/api/topics/#{topic.id}"

      expect(response).to have_http_status(:no_content)
      get "/api/topics"
      expect(response.parsed_body).to eq([])
    end

    it "returns 404 for an unknown id" do
      delete "/api/topics/0"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "user scoping" do
    let(:stranger) { User.create!(email: "other@example.com", password: "secret123") }
    let!(:strangers_topic) { stranger.topics.create!(title: "Secret") }

    it "lists only the signed-in user's topics" do
      signed_in_user.topics.create!(title: "Mine")

      get "/api/topics"

      expect(response.parsed_body.map { |t| t["title"] }).to eq([ "Mine" ])
    end

    it "assigns a created topic to the signed-in user" do
      post "/api/topics", params: { topic: { title: "Mine" } }, as: :json

      expect(Topic.find(response.parsed_body["id"]).user).to eq(signed_in_user)
    end

    it "404s on another user's topic for show, update, destroy" do
      get "/api/topics/#{strangers_topic.id}"
      expect(response).to have_http_status(:not_found)

      patch "/api/topics/#{strangers_topic.id}", params: { topic: { title: "Hacked" } }, as: :json
      expect(response).to have_http_status(:not_found)

      delete "/api/topics/#{strangers_topic.id}"
      expect(response).to have_http_status(:not_found)

      expect(strangers_topic.reload.title).to eq("Secret")
    end
  end
end
