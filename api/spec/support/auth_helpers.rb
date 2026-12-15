module AuthHelpers
  def auth_headers(user = signed_in_user)
    { "Authorization" => "Bearer #{AuthToken.encode(user.id)}" }
  end

  def signed_in_user
    @signed_in_user ||= User.create!(email: "me@example.com", password: "secret123")
  end
end

# Include in a request spec to send a valid token with every request.
module SignedInRequests
  include AuthHelpers

  %i[get post patch put delete].each do |verb|
    define_method(verb) do |path, **args|
      super(path, **args, headers: auth_headers.merge(args[:headers] || {}))
    end
  end
end

RSpec.configure do |config|
  config.include AuthHelpers, type: :request
end
