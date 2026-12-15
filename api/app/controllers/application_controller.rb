class ApplicationController < ActionController::API
  before_action :authenticate!

  DEFAULT_PAGE_SIZE = 20
  MAX_PAGE_SIZE = 100
  MAX_PAGE = 1_000_000

  private

  # Slices `scope` by ?page= (default 1) and ?size= (default 20, max 100);
  # invalid values fall back to defaults. Total goes in X-Total-Count.
  def paginate(scope)
    page = [ positive_int(params[:page]) || 1, MAX_PAGE ].min
    size = [ positive_int(params[:size]) || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE ].min
    response.set_header("X-Total-Count", scope.count.to_s)
    scope.offset((page - 1) * size).limit(size)
  end

  def positive_int(value)
    n = Integer(value.to_s, 10, exception: false)
    n if n&.positive?
  end

  def authenticate!
    token = request.authorization.to_s[/\ABearer (.+)\z/, 1]
    @current_user = User.find_by(id: AuthToken.decode(token)) if token
    head :unauthorized unless @current_user
  end
end
