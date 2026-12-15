require "rails_helper"

RSpec.describe "authentication", type: :request do
  let(:credentials) { { email: "me@example.com", password: "secret123" } }

  describe "POST /api/sign_up" do
    it "creates a user and returns a token" do
      post "/api/sign_up", params: { user: credentials }, as: :json

      expect(response).to have_http_status(:created)
      expect(response.parsed_body["token"]).to be_present
      expect(User.pluck(:email)).to eq([ "me@example.com" ])
    end

    it "rejects a duplicate email with 422" do
      User.create!(credentials)

      post "/api/sign_up", params: { user: credentials }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("email")
    end

    it "rejects a short password with 422" do
      post "/api/sign_up", params: { user: credentials.merge(password: "x") }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("password")
    end
  end

  describe "POST /api/sign_in" do
    before { User.create!(credentials) }

    it "returns a token that opens protected endpoints" do
      post "/api/sign_in", params: { user: credentials }, as: :json

      expect(response).to have_http_status(:ok)
      get "/api/topics", headers: { "Authorization" => "Bearer #{response.parsed_body['token']}" }
      expect(response).to have_http_status(:ok)
    end

    it "matches the email case-insensitively" do
      post "/api/sign_in", params: { user: credentials.merge(email: " ME@example.com ") }, as: :json

      expect(response).to have_http_status(:ok)
    end

    it "rejects a wrong password with 401" do
      post "/api/sign_in", params: { user: credentials.merge(password: "nope") }, as: :json

      expect(response).to have_http_status(:unauthorized)
    end

    it "rejects an unknown email with 401" do
      post "/api/sign_in", params: { user: credentials.merge(email: "x@example.com") }, as: :json

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "protected endpoints" do
    let(:user) { User.create!(credentials) }

    it "returns 401 without a token" do
      get "/api/topics"

      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 401 for an expired token" do
      token = AuthToken.encode(user.id, expires_in: -1.minute)

      get "/api/topics", headers: { "Authorization" => "Bearer #{token}" }

      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 401 for a tampered token" do
      header, _payload, signature = AuthToken.encode(user.id).split(".")
      forged = Base64.urlsafe_encode64({ sub: user.id + 1, exp: 1.hour.from_now.to_i }.to_json, padding: false)

      get "/api/topics", headers: { "Authorization" => "Bearer #{header}.#{forged}.#{signature}" }

      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 401 for a token signed with another key" do
      token = JWT.encode({ sub: user.id, exp: 1.hour.from_now.to_i }, "x" * 32, "HS256")

      get "/api/topics", headers: { "Authorization" => "Bearer #{token}" }

      expect(response).to have_http_status(:unauthorized)
    end

    it "returns 401 for a token whose user no longer exists" do
      token = AuthToken.encode(user.id)
      user.destroy!

      get "/api/topics", headers: { "Authorization" => "Bearer #{token}" }

      expect(response).to have_http_status(:unauthorized)
    end

    it "leaves hello public" do
      get "/api/hello"

      expect(response).to have_http_status(:ok)
    end
  end
end
