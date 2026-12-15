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
      topic = Topic.create!(title: "Old")

      patch "/api/topics/#{topic.id}", params: { topic: { title: "New" } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include("id" => topic.id, "title" => "New")
    end

    it "rejects a blank title with 422 and an errors object" do
      topic = Topic.create!(title: "Old")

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
      topic = Topic.create!(title: "Old")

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
end
