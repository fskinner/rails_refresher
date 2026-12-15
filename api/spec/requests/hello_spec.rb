require "rails_helper"

RSpec.describe "GET /api/hello", type: :request do
  it "returns the study message" do
    get "/api/hello"

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body).to eq("message" => "fskinner study")
  end
end
