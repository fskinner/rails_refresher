module Api
  class HelloController < ApplicationController
    def show
      render json: { message: "fskinner study" }
    end
  end
end
