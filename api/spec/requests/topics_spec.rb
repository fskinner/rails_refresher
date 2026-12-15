require "rails_helper"

RSpec.describe "/api/topics", type: :request do
  describe "GET /api/topics" do
    it "lists topics" do
      post "/api/topics", params: { topic: { title: "React hooks" } }, as: :json

      get "/api/topics"

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body.map { |t| t["title"] }).to eq([ "React hooks" ])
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
end
