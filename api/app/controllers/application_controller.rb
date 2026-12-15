class ApplicationController < ActionController::API
  before_action :authenticate!

  private

  def authenticate!
    token = request.authorization.to_s[/\ABearer (.+)\z/, 1]
    @current_user = User.find_by(id: AuthToken.decode(token)) if token
    head :unauthorized unless @current_user
  end
end
