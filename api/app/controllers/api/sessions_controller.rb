module Api
  class SessionsController < ApplicationController
    skip_before_action :authenticate!

    def sign_up
      user = User.new(credentials)
      if user.save
        render json: token_payload(user), status: :created
      else
        render json: { errors: user.errors }, status: :unprocessable_content
      end
    end

    def sign_in
      user = User.find_by(email: credentials[:email].to_s.strip.downcase)
      if user&.authenticate(credentials[:password].to_s)
        render json: token_payload(user)
      else
        head :unauthorized
      end
    end

    private

    def credentials
      params.expect(user: %i[email password])
    end

    def token_payload(user)
      { token: AuthToken.encode(user.id), user: { id: user.id, email: user.email } }
    end
  end
end
