module Api
  class HelloController < ApplicationController
    skip_before_action :authenticate!

    def show
      render json: { message: "fskinner study" }
    end
  end
end
