module Api
  class TopicsController < ApplicationController
    def index
      render json: @current_user.topics.search(params[:q]).order(:id)
    end

    def show
      render json: @current_user.topics.find(params[:id])
    end

    def create
      topic = @current_user.topics.new(topic_params)
      if topic.save
        render json: topic, status: :created
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    def update
      topic = @current_user.topics.find(params[:id])
      if topic.update(topic_params)
        render json: topic
      else
        render json: { errors: topic.errors }, status: :unprocessable_content
      end
    end

    def destroy
      @current_user.topics.find(params[:id]).destroy!
      head :no_content
    end

    private

    def topic_params
      params.expect(topic: [ :title ])
    end
  end
end
